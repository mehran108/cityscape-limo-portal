/*
https://docs.nestjs.com/providers#services
*/

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(User)
        private readonly UserRepository: Repository<User>
    ) {}
    
    async create(User: User): Promise<User> {
        const savedUser = await this.UserRepository.save(User);
        return savedUser;
    }
    
    async findAll(): Promise<User[]> {
        return this.UserRepository.find();
    }
    
    async findOne(id: number): Promise<User> {
        const User = await this.UserRepository.findOne({ where: { id } });
        return User;
    }
    async findByEmail(email: string): Promise<User> {
        const User = await this.UserRepository.findOne({ where: { email } });
        return User;
    }
    
    async update(id: number, UserData: User): Promise<User> {
        await this.UserRepository.update(id, UserData);
        const updatedUser = await this.findOne(id);
        return updatedUser;
    }
    
    async remove(id: number): Promise<void> {
        // Then delete the User
        await this.UserRepository.delete(id);
    }
}
