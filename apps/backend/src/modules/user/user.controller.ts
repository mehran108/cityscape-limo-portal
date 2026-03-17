/*
https://docs.nestjs.com/controllers#controllers
*/
import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { UserService } from './user.service';
import { User } from './user';

@Controller('Users')
export class UserController {
    constructor(private readonly UserService: UserService) {}

  @Post()
  create(@Body() UserData: User): Promise<User> {
    return this.UserService.create(UserData);
  }

  @Get()
  findAll(): Promise<User[]> {
    return this.UserService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<User> {
    return this.UserService.findOne(id);
  }

  @Get('findByEmail/:email')
  findByEmail(@Param('email') email: string): Promise<User> {
    console.log(email);
    return this.UserService.findByEmail(email);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() UserData: User): Promise<User> {
    return this.UserService.update(id, UserData);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.UserService.remove(id);
  }
}


