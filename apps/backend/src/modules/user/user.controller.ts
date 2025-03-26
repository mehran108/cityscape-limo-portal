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
  findOne(@Param('id') id: number): Promise<User> {
    return this.UserService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: number, @Body() UserData: User): Promise<User> {
    return this.UserService.update(id, UserData);
  }

  @Delete(':id')
  remove(@Param('id') id: number): Promise<void> {
    return this.UserService.remove(id);
  }
}
