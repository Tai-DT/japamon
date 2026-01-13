import { Injectable, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { EnergyService } from '../energy/energy.service';
import { TribulationService } from '../cultivation/tribulation.service';

// Temporary admin user (in production, store in database)
const ADMIN_USERS = [
  {
    id: 1,
    email: 'admin@japamon.com',
    passwordHash: '$2b$10$rOzJqZqZqZqZqZqZqZqZqOqZqZqZqZqZqZqZqZqZqZqZqZqZqZq', // password: admin123
    role: 'admin',
  },
];

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private usersService: UsersService,
    @Inject(forwardRef(() => EnergyService))
    private energyService: EnergyService,
    @Inject(forwardRef(() => TribulationService))
    private tribulationService: TribulationService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await this.usersService.validatePassword(user, password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const { passwordHash, ...result } = user;
    return result;
  }

  async validateAdmin(email: string, password: string): Promise<any> {
    const admin = ADMIN_USERS.find((u) => u.email === email);
    
    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // For demo, using simple comparison. In production, use bcrypt.compare
    const isPasswordValid = password === 'admin123'; // Temporary for demo

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return {
      id: admin.id,
      email: admin.email,
      role: admin.role,
    };
  }

  async login(user: any) {
    // Regenerate energy when user logs in
    try {
      await this.energyService.regenerateEnergy(user.id);
    } catch (error) {
      console.error('Failed to regenerate energy on login:', error);
      // Don't throw, just log
    }

    // Backup check for expired tribulation lifespan (single user)
    try {
      await this.tribulationService.checkUserLifespan(user.id);
    } catch (error) {
      console.error('Failed to check tribulation lifespan on login:', error);
      // Don't throw, just log
    }

    const payload = { email: user.email, sub: user.id, role: user.role || 'user' };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        role: user.role || 'user',
      },
    };
  }
}

