import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { WorkerPayment } from './worker-payment';
import { Worker } from '../worker/worker';

@Injectable()
export class WorkerPaymentService {
  constructor(
    @InjectRepository(WorkerPayment)
    private readonly paymentRepository: Repository<WorkerPayment>,
    @InjectRepository(Worker)
    private readonly workerRepository: Repository<Worker>
  ) {}

  async create(paymentData: Partial<WorkerPayment>): Promise<WorkerPayment> {
    const { worker, amount, ...data } = paymentData as any;
    
    const workerEntity = await this.workerRepository.findOne({
      where: { id: worker?.id || worker },
      relations: ['assignments', 'payments']
    });

    if (!workerEntity) {
      throw new NotFoundException('Worker not found');
    }

    // Calculate current pending earnings
    const totalEarned = workerEntity.assignments
      .filter(a => a.status === 'COMPLETED')
      .reduce((sum, assignment) => sum + Number(assignment.rate || 0), 0);

    const totalPaid = workerEntity.payments
      .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

    const pending = Math.max(0, totalEarned - totalPaid);

    // Validate payment amount
    const paymentAmount = Number(amount) || 0;
    if (paymentAmount <= 0) {
      throw new BadRequestException('Payment amount must be greater than zero');
    }
    
    if (paymentAmount > pending) {
      throw new BadRequestException(
        `Payment amount ₨${paymentAmount} exceeds unpaid earnings of ₨${pending}`
      );
    }

    const newPayment = {
      ...data,
      amount,
      worker: workerEntity
    };
    
    return await this.paymentRepository.save(newPayment);
  }

  async findAll(): Promise<WorkerPayment[]> {
    return await this.paymentRepository.find({
      relations: ['worker'],
      order: { payment_date: 'DESC' }
    });
  }

  async findOne(id: number): Promise<WorkerPayment> {
    const payment = await this.paymentRepository.findOne({
      where: { id },
      relations: ['worker']
    });
    
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }
    
    return payment;
  }

  async findByWorker(workerId: number): Promise<WorkerPayment[]> {
    return await this.paymentRepository.find({
      where: { worker: { id: workerId } },
      order: { payment_date: 'DESC' }
    });
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<WorkerPayment[]> {
    return await this.paymentRepository.find({
      where: {
        payment_date: Between(startDate, endDate)
      },
      relations: ['worker'],
      order: { payment_date: 'DESC' }
    });
  }

  async update(id: number, paymentData: Partial<WorkerPayment>): Promise<WorkerPayment> {
    const payment = await this.findOne(id);
    Object.assign(payment, paymentData);
    return await this.paymentRepository.save(payment);
  }

  async remove(id: number): Promise<void> {
    const payment = await this.findOne(id);
    await this.paymentRepository.remove(payment);
  }

  async getTotalPaidToWorker(workerId: number): Promise<number> {
    const payments = await this.findByWorker(workerId);
    return payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  }
}
