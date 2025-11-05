import { addToWaitlist, registerAsCEO, isEmailInAnyWaitlist, isEmailRegisteredAsCEO } from './firebase-firestore-utils';

async function testSingleEmailRestriction() {
  console.log('Testing single email restriction...');
  
  // Test email
  const testEmail = 'test@example.com';
  
  // Check if email is already in use
  const isUsed = await isEmailInAnyWaitlist(testEmail);
  const isCEO = await isEmailRegisteredAsCEO(testEmail);
  
  console.log(`Email ${testEmail} is in waitlist: ${isUsed}`);
  console.log(`Email ${testEmail} is registered as CEO: ${isCEO}`);
  
  if (!isUsed && !isCEO) {
    // Try to add to waitlist
    const result1 = await addToWaitlist('Test College', 'Test User', testEmail);
    console.log('First waitlist registration:', result1);
    
    // Try to add to waitlist again with different college
    const result2 = await addToWaitlist('Another College', 'Test User', testEmail);
    console.log('Second waitlist registration:', result2);
    
    // Try to register as CEO
    const result3 = await registerAsCEO('Third College', 'Test User', testEmail, '1234567890');
    console.log('CEO registration:', result3);
  } else {
    console.log('Test email is already in use, skipping registration tests');
  }
}

// Run the test
testSingleEmailRestriction().catch(console.error);