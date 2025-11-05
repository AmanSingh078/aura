/**
 * Simple test script to verify Firestore connection and basic functionality
 */

import { db } from '../components/firebase';
import { collection, getDocs } from 'firebase/firestore';

async function testFirestoreConnection(): Promise<void> {
  try {
    console.log('Testing Firestore connection...');
    
    // Try to access the colleges collection
    const collegesRef = collection(db, 'colleges');
    const snapshot = await getDocs(collegesRef);
    
    console.log(`✅ Firestore connection successful!`);
    console.log(`Found ${snapshot.size} colleges in the database.`);
    
    // Show first few colleges
    let count = 0;
    snapshot.forEach((doc) => {
      if (count < 5) {
        console.log(`- ${doc.data().name}`);
        count++;
      }
    });
    
    if (snapshot.size > 5) {
      console.log(`... and ${snapshot.size - 5} more colleges`);
    }
  } catch (error) {
    console.error('❌ Firestore connection failed:', error);
  }
}

// Run the test
testFirestoreConnection();