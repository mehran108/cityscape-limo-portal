import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderItem } from './order-item';
import { TailorOrder } from '../tailor-order/tailor-order';
import { Measurement } from '../measurement/measurement';

@Injectable()
export class OrderItemService {
  constructor(
    @InjectRepository(OrderItem)
    private readonly itemRepository: Repository<OrderItem>,
    @InjectRepository(TailorOrder)
    private readonly orderRepository: Repository<TailorOrder>,
    @InjectRepository(Measurement)
    private readonly measurementRepository: Repository<Measurement>
  ) {}

  async create(itemData: Partial<OrderItem>): Promise<OrderItem> {
    const { order, measurement, ...data } = itemData as any;
    
    // Validate required fields
    if (!order) {
      throw new BadRequestException('Order is required for order item');
    }

    if (!data.garment_type) {
      throw new BadRequestException('Garment type is required');
    }

    if (!data.rate || data.rate <= 0) {
      throw new BadRequestException('Valid rate must be provided (must be greater than 0)');
    }
    
    const orderEntity = await this.orderRepository.findOne({
      where: { id: order?.id || order }
    });

    if (!orderEntity) {
      throw new NotFoundException(`Order with ID ${order?.id || order} not found`);
    }

    let measurementEntity = null;
    if (measurement) {
      measurementEntity = await this.measurementRepository.findOne({
        where: { id: measurement?.id || measurement }
      });
      
      if (!measurementEntity) {
        throw new NotFoundException(`Measurement with ID ${measurement?.id || measurement} not found`);
      }
    }

    const newItem = {
      ...data,
      order: orderEntity,
      measurement: measurementEntity
    };
    
    return await this.itemRepository.save(newItem);
  }

  async findAll(): Promise<OrderItem[]> {
    return await this.itemRepository.find({
      relations: ['order', 'order.customer', 'measurement', 'task_assignments']
    });
  }

  async findOne(id: number): Promise<OrderItem> {
    const item = await this.itemRepository.findOne({
      where: { id },
      relations: ['order', 'order.customer', 'measurement', 'task_assignments', 'task_assignments.worker']
    });
    
    if (!item) {
      throw new NotFoundException(`Order item with ID ${id} not found`);
    }
    
    return item;
  }

  async findByOrder(orderId: number): Promise<OrderItem[]> {
    return await this.itemRepository.find({
      where: { order: { id: orderId } },
      relations: ['measurement', 'task_assignments', 'task_assignments.worker']
    });
  }

  async update(id: number, itemData: Partial<OrderItem>): Promise<OrderItem> {
    const item = await this.findOne(id);
    Object.assign(item, itemData);
    return await this.itemRepository.save(item);
  }

  async remove(id: number): Promise<void> {
    const item = await this.findOne(id);
    await this.itemRepository.remove(item);
  }
}
