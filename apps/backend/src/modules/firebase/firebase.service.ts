import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService implements OnApplicationBootstrap {
  private readonly logger = new Logger(FirebaseService.name);
  private db: admin.firestore.Firestore;

  onApplicationBootstrap() {
    if (admin.apps.length === 0) {
      const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      if (serviceAccount) {
        try {
          // Strip surrounding quotes if any, then parse
          const cleaned = serviceAccount.trim().replace(/^['"]|['"]$/g, '');
          const parsed = JSON.parse(cleaned);
          // Ensure private_key newlines are real newlines (in case env var escaped them)
          if (parsed.private_key) {
            parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
          }
          admin.initializeApp({
            credential: admin.credential.cert(parsed),
          });
        } catch (err) {
          this.logger.error('Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON', err);
          throw err;
        }
      } else {
        // Fallback: use GOOGLE_APPLICATION_CREDENTIALS env var or default app
        admin.initializeApp({
          credential: admin.credential.applicationDefault(),
        });
      }
    }
    this.db = admin.firestore();
    this.logger.log('Firebase Firestore initialized');
  }

  getFirestore(): admin.firestore.Firestore {
    return this.db;
  }

  collection(name: string): admin.firestore.CollectionReference {
    return this.db.collection(name);
  }
}
