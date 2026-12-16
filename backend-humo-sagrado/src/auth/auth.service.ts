
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
  ) {}

  async login(username: string, password: string) {
    const adminUsername = process.env.ADMIN_USERNAME;
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

    if (!adminUsername || !adminPasswordHash) {
      throw new UnauthorizedException('Credenciales de administrador no configuradas');
    }

    if (username !== adminUsername) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    const passwordIsValid = await bcrypt.compare(
      password,
      adminPasswordHash,
    );

    if (!passwordIsValid) {
      throw new UnauthorizedException('Usuario o contraseña incorrectos');
    }

    const payload = {
      sub: 'admin',
      username,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
