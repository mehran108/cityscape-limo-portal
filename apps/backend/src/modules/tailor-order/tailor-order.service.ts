import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, In } from 'typeorm';
import { TailorOrder, OrderStatus } from './tailor-order';
import { TailorCustomer } from '../tailor-customer/tailor-customer';

@Injectable()
export class TailorOrderService {
  constructor(
    @InjectRepository(TailorOrder)
    private readonly orderRepository: Repository<TailorOrder>,
    @InjectRepository(TailorCustomer)
    private readonly customerRepository: Repository<TailorCustomer>
  ) {}

  private generateOrderNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `ORD-${year}${month}${day}-${random}`;
  }

  async create(orderData: Partial<TailorOrder>): Promise<TailorOrder> {
    const { customer, items, ...data } = orderData as any;
    
    // Validate required fields
    if (!customer) {
      throw new BadRequestException('Customer is required to create an order');
    }
    
    const customerEntity = await this.customerRepository.findOne({
      where: { id: customer?.id || customer }
    });

    if (!customerEntity) {
      throw new NotFoundException(`Customer with ID ${customer?.id || customer} not found`);
    }

    if (!data.order_date) {
      throw new BadRequestException('Order date is required');
    }

    const newOrder = {
      ...data,
      customer: customerEntity,
      order_number: this.generateOrderNumber(),
      items: items || []
    };
    
    return await this.orderRepository.save(newOrder);
  }

  async findAll(): Promise<TailorOrder[]> {
    return await this.orderRepository.find({
      relations: ['customer', 'items', 'items.measurement', 'items.task_assignments', 'payments'],
      order: { created_at: 'DESC' }
    });
  }

  async findOne(id: number): Promise<TailorOrder> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['customer', 'items', 'items.measurement', 'items.task_assignments', 'items.task_assignments.worker', 'payments']
    });
    
    if (!order) {
      throw new NotFoundException(`Order with ID ${id} not found`);
    }
    
    return order;
  }

  async findByOrderNumber(orderNumber: string): Promise<TailorOrder> {
    const order = await this.orderRepository.findOne({
      where: { order_number: orderNumber },
      relations: ['customer', 'items', 'items.measurement', 'items.task_assignments', 'payments']
    });
    
    if (!order) {
      throw new NotFoundException(`Order with number ${orderNumber} not found`);
    }
    
    return order;
  }

  async findByStatus(status: OrderStatus): Promise<TailorOrder[]> {
    return await this.orderRepository.find({
      where: { status },
      relations: ['customer', 'items'],
      order: { created_at: 'DESC' }
    });
  }

  async findByCustomer(customerId: number): Promise<TailorOrder[]> {
    return await this.orderRepository.find({
      where: { customer: { id: customerId } },
      relations: ['items', 'payments'],
      order: { created_at: 'DESC' }
    });
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<TailorOrder[]> {
    return await this.orderRepository.find({
      where: {
        created_at: Between(startDate, endDate)
      },
      relations: ['customer', 'items', 'payments'],
      order: { created_at: 'DESC' }
    });
  }

  async update(id: number, orderData: Partial<TailorOrder>): Promise<TailorOrder> {
    const order = await this.findOne(id);
    
    // Don't allow updating order_number
    delete orderData['order_number'];
    
    Object.assign(order, orderData);
    return await this.orderRepository.save(order);
  }

  async updateStatus(id: number, status: OrderStatus): Promise<TailorOrder> {
    const order = await this.findOne(id);
    
    // Validate status workflow
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.BOOKED]: [OrderStatus.CUTTING],
      [OrderStatus.CUTTING]: [OrderStatus.STITCHING],
      [OrderStatus.STITCHING]: [OrderStatus.FINISHING],
      [OrderStatus.FINISHING]: [OrderStatus.READY],
      [OrderStatus.READY]: [OrderStatus.DELIVERED],
      [OrderStatus.DELIVERED]: []
    };

    if (!validTransitions[order.status].includes(status)) {
      throw new BadRequestException(
        `Invalid status transition from ${order.status} to ${status}`
      );
    }

    order.status = status;
    return await this.orderRepository.save(order);
  }

  async remove(id: number): Promise<void> {
    const order = await this.findOne(id);
    await this.orderRepository.remove(order);
  }

  async getOrderSummary(id: number): Promise<any> {
    const order = await this.findOne(id);
    
    const totalPaid = order.payments.reduce((sum, payment) => 
      sum + Number(payment.amount), 0
    );
    
    const balance = Number(order.total_price) - totalPaid;

    return {
      order,
      totalPaid,
      balance,
      itemCount: order.items.length,
      isPaid: balance <= 0
    };
  }

  async getPendingOrders(): Promise<TailorOrder[]> {
    return await this.orderRepository.find({
      where: {
        status: In([OrderStatus.BOOKED, OrderStatus.CUTTING, OrderStatus.STITCHING, OrderStatus.FINISHING, OrderStatus.READY])
      },
      relations: ['customer', 'items'],
      order: { delivery_date: 'ASC' }
    });
  }
}
