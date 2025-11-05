import { checkCollegeHasCEO, registerAsCEO, checkCollegeExists } from './firebase-firestore-utils';

async function testCollegeCEOCheck() {
  console.log('Testing college CEO check functionality...');
  
  // Test with a college that likely exists
  const testCollege = 'Harvard University';
  
  try {
    // Check if college exists
    const collegeExists = await checkCollegeExists(testCollege);
    console.log(`College "${testCollege}" exists: ${collegeExists.exists}`);
    
    if (collegeExists.exists) {
      // Check if college has a CEO
      const hasCEO = await checkCollegeHasCEO(testCollege);
      console.log(`College "${testCollege}" has CEO: ${hasCEO}`);
      
      // If no CEO, try to register as CEO (this would be a real test in a dev environment)
      if (!hasCEO) {
        console.log(`College "${testCollege}" has no CEO. User should be prompted to become CEO.`);
      } else {
        console.log(`College "${testCollege}" already has a CEO. User should be added to waitlist directly.`);
      }
    } else {
      console.log(`College "${testCollege}" does not exist. User should be prompted to create it.`);
    }
  } catch (error) {
    console.error('Error during test:', error);
  }
}

// Run the test
testCollegeCEOCheck().catch(console.error);