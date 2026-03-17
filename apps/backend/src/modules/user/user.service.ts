import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { User } from './user';

@Injectable()
export class UserService {
  private readonly COLLECTION = 'users';

  constructor(private readonly firebase: FirebaseService) {}

  private toEntity(id: string, data: any): User {
    return { id, ...data } as any;
  }

  async create(userData: User): Promise<User> {
    const payload = { ...userData };
    delete (payload as any).id;
    const ref = await this.firebase.collection(this.COLLECTION).add(payload);
    return this.toEntity(ref.id, payload);
  }

  async findAll(): Promise<User[]> {
    const snap = await this.firebase.collection(this.COLLECTION).get();
    return snap.docs.map(d => this.toEntity(d.id, d.data()));
  }

  async findOne(id: string): Promise<User> {
    const doc = await this.firebase.collection(this.COLLECTION).doc(id).get();
    if (!doc.exists) return null;
    return this.toEntity(doc.id, doc.data());
  }

  async findByEmail(email: string): Promise<User> {
    const snap = await this.firebase.collection(this.COLLECTION)
      .where('email', '==', email).limit(1).get();
    if (snap.empty) return null;
    return this.toEntity(snap.docs[0].id, snap.docs[0].data());
  }

  async update(id: string, userData: User): Promise<User> {
    const { id: _id, ...payload } = userData as any;
    await this.firebase.collection(this.COLLECTION).doc(id).update(payload);
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    await this.firebase.collection(this.COLLECTION).doc(id).delete();
  }
}
