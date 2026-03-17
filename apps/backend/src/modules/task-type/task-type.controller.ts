import { Controller, Get, Post, Put, Delete, Param, Body } from '@nestjs/common';
import { TaskTypeService } from './task-type.service';
import { TaskType } from './task-type';

@Controller('task-types')
export class TaskTypeController {
  constructor(private readonly taskTypeService: TaskTypeService) {}

  @Post()
  create(@Body() taskTypeData: Partial<TaskType>): Promise<TaskType> {
    return this.taskTypeService.create(taskTypeData);
  }

  @Get()
  findAll(): Promise<TaskType[]> {
    return this.taskTypeService.findAll();
  }

  @Get('garment/:garmentType')
  findByGarmentType(@Param('garmentType') garmentType: string): Promise<TaskType[]> {
    return this.taskTypeService.findByGarmentType(garmentType);
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<TaskType> {
    return this.taskTypeService.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() taskTypeData: Partial<TaskType>
  ): Promise<TaskType> {
    return this.taskTypeService.update(id, taskTypeData);
  }

  @Delete(':id')
  remove(@Param('id') id: string): Promise<void> {
    return this.taskTypeService.remove(id);
  }
}


