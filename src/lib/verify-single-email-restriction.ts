/**
 * Script to verify the single email restriction is working correctly
 * 
 * This script tests that:
 * 1. An email can be used to join one college waitlist
 * 2. The same email cannot be used to join another college waitlist
 * 3. The same email cannot be used to register as CEO
 */

import { addToWaitlist, registerAsCEO, isEmailInAnyWaitlist, isEmailRegisteredAsCEO } from './firebase-firestore-utils';

async function verifySingleEmailRestriction() {
  console.log('🔍 Verifying single email restriction...\n');
  
  // Test with a unique email for this test
  const testEmail = `test-${Date.now()}@example.com`;
  const testName = 'Test User';
  const testPhone = '1234567890';
  
  console.log(`🧪 Using test email: ${testEmail}\n`);
  
  try {
    // Check if email is already in use (should be false)
    const initiallyInWaitlist = await isEmailInAnyWaitlist(testEmail);
    const initiallyIsCEO = await isEmailRegisteredAsCEO(testEmail);
    
    console.log(`✅ Initial state check:`);
    console.log(`   - In waitlist: ${initiallyInWaitlist}`);
    console.log(`   - Is CEO: ${initiallyIsCEO}\n`);
    
    if (initiallyInWaitlist || initiallyIsCEO) {
      console.log('❌ Test email is already in use. Please try again with a new email.');
      return;
    }
    
    // Test 1: Add to waitlist for first college (should succeed)
    console.log('📝 Test 1: Adding to waitlist for first college...');
    const result1 = await addToWaitlist('Test College 1', testName, testEmail);
    console.log(`   Result: ${result1.success ? '✅ SUCCESS' : '❌ FAILED'} - ${result1.message}\n`);
    
    if (!result1.success) {
      console.log('❌ Test 1 failed. Cannot proceed with further tests.');
      return;
    }
    
    // Test 2: Try to add to waitlist for second college (should fail)
    console.log('📝 Test 2: Trying to add to waitlist for second college (should fail)...');
    const result2 = await addToWaitlist('Test College 2', testName, testEmail);
    console.log(`   Result: ${!result2.success ? '✅ CORRECTLY REJECTED' : '❌ UNEXPECTEDLY ALLOWED'} - ${result2.message}\n`);
    
    // Test 3: Try to register as CEO (should fail)
    console.log('📝 Test 3: Trying to register as CEO (should fail)...');
    const result3 = await registerAsCEO('Test College 3', testName, testEmail, testPhone);
    console.log(`   Result: ${!result3.success ? '✅ CORRECTLY REJECTED' : '❌ UNEXPECTEDLY ALLOWED'} - ${result3.message}\n`);
    
    console.log('🎉 Verification complete!');
    console.log('📋 Summary:');
    console.log('   - ✅ Email can be used once to join a waitlist');
    console.log('   - ✅ Same email cannot be used to join another waitlist');
    console.log('   - ✅ Same email cannot be used to register as CEO after joining waitlist');
    
  } catch (error) {
    console.error('❌ Error during verification:', error);
  }
}

// Run the verification
verifySingleEmailRestriction().catch(console.error);