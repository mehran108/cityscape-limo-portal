import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { CustomerPayment } from './customer-payment';
import { TailorOrder } from '../tailor-order/tailor-order';

@Injectable()
export class CustomerPaymentService {
  constructor(
    @InjectRepository(CustomerPayment)
    private readonly paymentRepository: Repository<CustomerPayment>,
    @InjectRepository(TailorOrder)
    private readonly orderRepository: Repository<TailorOrder>
  ) {}

  async create(paymentData: Partial<CustomerPayment>): Promise<CustomerPayment> {
    const { order, ...data } = paymentData as any;
    
    const orderEntity = await this.orderRepository.findOne({
      where: { id: order?.id || order }
    });

    if (!orderEntity) {
      throw new NotFoundException('Order not found');
    }

    const newPayment = {
      ...data,
      order: orderEntity
    };
    
    return await this.paymentRepository.save(newPayment);
  }

  async findAll(): Promise<CustomerPayment[]> {
    return await this.paymentRepository.find({
      relations: ['order', 'order.customer'],
      order: { payment_date: 'DESC' }
    });
  }

  async findOne(id: number): Promise<CustomerPayment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['order', 'order.customer']
    });
    
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }
    
    return payment;
  }

  async findByOrder(orderId: number): Promise<CustomerPayment[]> {
    return await this.paymentRepository.find({
      where: { order: { id: orderId } },
      order: { payment_date: 'DESC' }
    });
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<CustomerPayment[]> {
    return await this.paymentRepository.find({
      where: {
        payment_date: Between(startDate, endDate)
      },
      relations: ['order', 'order.customer'],
      order: { payment_date: 'DESC' }
    });
  }

  async update(id: number, paymentData: Partial<CustomerPayment>): Promise<CustomerPayment> {
    const payment = await this.findOne(id);
    Object.assign(payment, paymentData);
    return await this.paymentRepository.save(payment);
  }

  async remove(id: number): Promise<void> {
    const payment = await this.findOne(id);
    await this.paymentRepository.remove(payment);
  }

  async getTotalPaidForOrder(orderId: number): Promise<number> {
    const payments = await this.findByOrder(orderId);
    return payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }
}
