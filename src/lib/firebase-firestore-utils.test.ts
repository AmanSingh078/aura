/**
 * Integration tests for Firebase Firestore utilities
 * These tests should be run in a development environment with proper Firebase configuration
 */

import { 
  fetchColleges, 
  checkCollegeExists, 
  addToWaitlist, 
  registerAsCEO,
  isValidEmail,
  isValidPhone
} from './firebase-firestore-utils';

// Simple test runner
async function runTest(name: string, testFn: () => Promise<boolean>): Promise<void> {
  try {
    const result = await testFn();
    console.log(`✅ ${name}: ${result ? 'PASSED' : 'FAILED'}`);
  } catch (error) {
    console.log(`❌ ${name}: FAILED with error - ${error}`);
  }
}

// Test email validation
async function testEmailValidation(): Promise<boolean> {
  const validEmails = [
    'test@example.com',
    'user.name@domain.co.uk',
    'test123@test-domain.org'
  ];
  
  const invalidEmails = [
    'invalid-email',
    '@domain.com',
    'test@',
    'test@domain',
    ''
  ];
  
  const validResults = validEmails.every(email => isValidEmail(email));
  const invalidResults = invalidEmails.every(email => !isValidEmail(email));
  
  return validResults && invalidResults;
}

// Test phone validation
async function testPhoneValidation(): Promise<boolean> {
  const validPhones = [
    '1234567890',
    '+1-234-567-8900',
    '(123) 456-7890',
    '123 456 7890'
  ];
  
  const invalidPhones = [
    'invalid-phone',
    'abc-def-ghij',
    ''
  ];
  
  const validResults = validPhones.every(phone => isValidPhone(phone));
  const invalidResults = invalidPhones.every(phone => !isValidPhone(phone));
  
  return validResults && invalidResults;
}

// Test fetchColleges function
async function testFetchColleges(): Promise<boolean> {
  try {
    const colleges = await fetchColleges();
    console.log('Fetched colleges:', colleges);
    return Array.isArray(colleges) && colleges.length >= 0;
  } catch (error) {
    console.error('Error fetching colleges:', error);
    return false;
  }
}

// Test checkCollegeExists function
async function testCheckCollegeExists(): Promise<boolean> {
  try {
    // Test with a known college
    const result = await checkCollegeExists('Harvard University');
    console.log('College exists result:', result);
    return typeof result === 'object' && 'exists' in result;
  } catch (error) {
    console.error('Error checking college existence:', error);
    return false;
  }
}

// Run all tests
async function runAllTests(): Promise<void> {
  console.log('Running Firebase Firestore Utilities Tests...\n');
  
  await runTest('Email Validation', testEmailValidation);
  await runTest('Phone Validation', testPhoneValidation);
  await runTest('Fetch Colleges', testFetchColleges);
  await runTest('Check College Exists', testCheckCollegeExists);
  
  console.log('\nTests completed.');
}

// Export for use in other files
export { runAllTests };

// Run tests if this file is executed directly
if (typeof window === 'undefined' && require.main === module) {
  runAllTests();
}