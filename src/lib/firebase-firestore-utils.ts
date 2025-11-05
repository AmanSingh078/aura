import { db } from '../components/firebase';
import { 
  collection, 
  doc, 
  addDoc, 
  setDoc, 
  query, 
  where, 
  getDocs, 
  getDoc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';

// Utility function to handle Firebase errors
export const handleFirebaseError = (error: any): string => {
  console.error('Firebase error:', error);
  
  if (error.code) {
    switch (error.code) {
      case 'permission-denied':
        return 'Permission denied. Please contact support.';
      case 'unavailable':
        return 'Network error. Please check your connection.';
      default:
        return `Firebase error: ${error.message || error.code}`;
    }
  }
  
  return 'An unexpected error occurred. Please try again.';
};

// Utility function to validate email
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Utility function to validate phone number
export const isValidPhone = (phone: string): boolean => {
  const phoneRegex = /^[0-9+\-\s()]+$/;
  return phoneRegex.test(phone);
};

// Utility function to check if college exists
export const checkCollegeExists = async (collegeName: string): Promise<{ exists: boolean; data: any }> => {
  try {
    const collegesRef = collection(db, 'colleges');
    const q = query(collegesRef, where('name', '==', collegeName));
    const querySnapshot = await getDocs(q);
    
    if (!querySnapshot.empty) {
      const docSnap = querySnapshot.docs[0];
      return {
        exists: true,
        data: {
          [docSnap.id]: docSnap.data()
        }
      };
    }
    
    return { exists: false, data: null };
  } catch (error) {
    console.error('Error checking college existence:', error);
    return { exists: false, data: null };
  }
};

// Utility function to add college name only (when user says "no thanks")
export const addCollegeNameOnly = async (
  collegeName: string
): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    // Validate input
    if (!collegeName) {
      return { success: false, message: 'College name is required.' };
    }
    
    // Check if college already exists
    const collegeCheck = await checkCollegeExists(collegeName);
    
    if (collegeCheck.exists) {
      return { success: false, message: 'This college is already registered.' };
    }
    
    // Add college with empty CEO and waitlist
    const collegesRef = collection(db, 'colleges');
    const collegeData = {
      name: collegeName,
      waitlist: {},
      createdAt: serverTimestamp()
    };
    
    const docRef = await addDoc(collegesRef, collegeData);
    
    return { 
      success: true, 
      message: `College "${collegeName}" has been added to our database.`,
      data: { id: docRef.id, ...collegeData }
    };
  } catch (error) {
    return { success: false, message: handleFirebaseError(error) };
  }
};

// Utility function to check if email exists in any college's waitlist
export const isEmailInAnyWaitlist = async (email: string): Promise<boolean> => {
  try {
    const collegesRef = collection(db, 'colleges');
    const querySnapshot = await getDocs(collegesRef);
    
    for (const docSnap of querySnapshot.docs) {
      const collegeData = docSnap.data();
      if (collegeData.waitlist) {
        const waitlistEntries = Object.values(collegeData.waitlist);
        const emailExists = waitlistEntries.some((entry: any) => entry.email === email);
        if (emailExists) {
          return true;
        }
      }
    }
    return false;
  } catch (error) {
    console.error('Error checking if email is in any waitlist:', error);
    return false;
  }
};

// Utility function to check if email is registered as Campus CEO
export const isEmailRegisteredAsCEO = async (email: string): Promise<boolean> => {
  try {
    const collegesRef = collection(db, 'colleges');
    const querySnapshot = await getDocs(collegesRef);
    
    for (const docSnap of querySnapshot.docs) {
      const collegeData = docSnap.data();
      if (collegeData.campusCEO && collegeData.campusCEO.email === email) {
        return true;
      }
    }
    return false;
  } catch (error) {
    console.error('Error checking if email is registered as CEO:', error);
    return false;
  }
};

// Utility function to check if college has a CEO
export const checkCollegeHasCEO = async (collegeName: string): Promise<boolean> => {
  try {
    const collegeCheck = await checkCollegeExists(collegeName);
    
    if (!collegeCheck.exists) {
      return false;
    }
    
    // College exists, get college data
    const collegeId = Object.keys(collegeCheck.data)[0];
    const collegeDocRef = doc(db, `colleges/${collegeId}`);
    const collegeDoc = await getDoc(collegeDocRef);
    
    if (!collegeDoc.exists()) {
      return false;
    }
    
    const collegeData = collegeDoc.data();
    return !!collegeData.campusCEO;
  } catch (error) {
    console.error('Error checking if college has CEO:', error);
    return false;
  }
};

// Utility function to add to waitlist
export const addToWaitlist = async (
  collegeName: string,
  name: string,
  email: string
): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    // Validate inputs
    if (!collegeName || !name || !email) {
      return { success: false, message: 'All fields are required.' };
    }
    
    if (!isValidEmail(email)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    
    // Check if email is already registered anywhere in the system
    const isEmailAlreadyUsed = await isEmailInAnyWaitlist(email);
    if (isEmailAlreadyUsed) {
      return { success: false, message: 'This email is already registered in our system. Each email can only be used once.' };
    }
    
    // Check if email is already registered as Campus CEO
    const isCEO = await isEmailRegisteredAsCEO(email);
    if (isCEO) {
      return { success: false, message: 'This email is already registered as a Campus CEO. You cannot join the waitlist with the same email.' };
    }
    
    // Check if college exists
    const collegeCheck = await checkCollegeExists(collegeName);
    
    if (!collegeCheck.exists) {
      return { 
        success: false, 
        message: `College "${collegeName}" is not registered.` 
      };
    }
    
    // College exists, get college data
    const collegeId = Object.keys(collegeCheck.data)[0];
    const collegeDocRef = doc(db, `colleges/${collegeId}`);
    const collegeDoc = await getDoc(collegeDocRef);
    
    if (!collegeDoc.exists()) {
      return { 
        success: false, 
        message: `College "${collegeName}" not found.` 
      };
    }
    
    const collegeData = collegeDoc.data();
    
    // Add to waitlist (no need to check for duplicates within college anymore)
    const waitlistEntry = {
      name,
      email,
      college: collegeName,
      timestamp: serverTimestamp()
    };
    
    // Generate a new ID for the waitlist entry
    const newWaitlistId = Date.now().toString();
    const updatedWaitlist = {
      ...collegeData.waitlist,
      [newWaitlistId]: waitlistEntry
    };
    
    // Update college document with new waitlist entry
    await updateDoc(collegeDocRef, {
      waitlist: updatedWaitlist
    });
    
    return { 
      success: true, 
      message: 'Successfully added to the waitlist! We will notify you when spots open up.',
      data: waitlistEntry
    };
  } catch (error) {
    return { success: false, message: handleFirebaseError(error) };
  }
};

// Utility function to register as Campus CEO
export const registerAsCEO = async (
  collegeName: string,
  name: string,
  email: string,
  phone: string
): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    // Validate inputs
    if (!collegeName || !name || !email || !phone) {
      return { success: false, message: 'All fields are required.' };
    }
    
    if (!isValidEmail(email)) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    
    if (!isValidPhone(phone)) {
      return { success: false, message: 'Please enter a valid phone number.' };
    }
    
    // Check if email is already registered anywhere in the system
    const isEmailAlreadyUsed = await isEmailInAnyWaitlist(email);
    if (isEmailAlreadyUsed) {
      return { success: false, message: 'This email is already registered in our system. Each email can only be used once.' };
    }
    
    // Check if email is already registered as Campus CEO
    const isCEO = await isEmailRegisteredAsCEO(email);
    if (isCEO) {
      return { success: false, message: 'This email is already registered as a Campus CEO.' };
    }
    
    // Check if college already exists
    const collegeCheck = await checkCollegeExists(collegeName);
    
    const ceoData = {
      name,
      email,
      phone,
      college: collegeName,
      timestamp: serverTimestamp()
    };
    
    if (collegeCheck.exists) {
      // College exists, check if it already has a CEO
      const collegeId = Object.keys(collegeCheck.data)[0];
      const collegeDocRef = doc(db, `colleges/${collegeId}`);
      const collegeDoc = await getDoc(collegeDocRef);
      
      if (!collegeDoc.exists()) {
        return { success: false, message: 'College not found.' };
      }
      
      const collegeData = collegeDoc.data();
      
      if (collegeData.campusCEO) {
        return { success: false, message: 'This college already has a Campus CEO!' };
      } else {
        // Update college with CEO info
        await updateDoc(collegeDocRef, {
          campusCEO: ceoData
        });
        
        // Add CEO to waitlist as well
        const waitlistEntry = {
          name,
          email,
          college: collegeName,
          timestamp: serverTimestamp()
        };
        
        // Generate a new ID for the waitlist entry
        const newWaitlistId = Date.now().toString();
        const updatedWaitlist = {
          ...collegeData.waitlist,
          [newWaitlistId]: waitlistEntry
        };
        
        // Update college document with new waitlist entry
        await updateDoc(collegeDocRef, {
          waitlist: updatedWaitlist
        });
        
        return { 
          success: true, 
          message: 'Successfully became Campus CEO for this college! Our team will contact you within 48 hours.',
          data: { name, email, phone, college: collegeName }
        };
      }
    } else {
      // College doesn't exist, create new college with CEO
      const collegesRef = collection(db, 'colleges');
      
      // Create initial waitlist with CEO as first entry
      const waitlistEntry = {
        name,
        email,
        college: collegeName,
        timestamp: serverTimestamp()
      };
      
      const newWaitlistId = Date.now().toString();
      const waitlist = {
        [newWaitlistId]: waitlistEntry
      };
      
      const collegeData = {
        name: collegeName,
        campusCEO: ceoData,
        waitlist,
        createdAt: serverTimestamp()
      };
      
      const docRef = await addDoc(collegesRef, collegeData);
      
      return { 
        success: true, 
        message: 'Successfully registered as Campus CEO! Our team will contact you within 48 hours.',
        data: { id: docRef.id, ...collegeData }
      };
    }
  } catch (error) {
    return { success: false, message: handleFirebaseError(error) };
  }
};

// Utility function to get all waitlist entries for a college
export const getCollegeWaitlist = async (
  collegeName: string
): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    // Check if college exists
    const collegeCheck = await checkCollegeExists(collegeName);
    
    if (!collegeCheck.exists) {
      return { 
        success: false, 
        message: `College "${collegeName}" is not registered.` 
      };
    }
    
    // College exists, get college data
    const collegeId = Object.keys(collegeCheck.data)[0];
    const collegeDocRef = doc(db, `colleges/${collegeId}`);
    const collegeDoc = await getDoc(collegeDocRef);
    
    if (!collegeDoc.exists()) {
      return { 
        success: false, 
        message: `College "${collegeName}" not found.` 
      };
    }
    
    const collegeData = collegeDoc.data();
    
    // Get waitlist entries
    let waitlistEntries: any[] = [];
    if (collegeData.waitlist) {
      waitlistEntries = Object.values(collegeData.waitlist);
    }
    
    return { 
      success: true, 
      message: `Found ${waitlistEntries.length} entries in the waitlist for ${collegeName}.`,
      data: { 
        college: collegeName,
        campusCEO: collegeData.campusCEO,
        waitlist: waitlistEntries
      }
    };
  } catch (error) {
    return { success: false, message: handleFirebaseError(error) };
  }
};

// Utility function to get all colleges with their data
export const getAllCollegesData = async (): Promise<{ success: boolean; message: string; data?: any }> => {
  try {
    const collegesRef = collection(db, 'colleges');
    const querySnapshot = await getDocs(collegesRef);
    
    const collegesList = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return { 
      success: true, 
      message: `Found ${collegesList.length} colleges in the database.`,
      data: collegesList
    };
  } catch (error) {
    return { success: false, message: handleFirebaseError(error) };
  }
};

// Utility function to fetch colleges
export const fetchColleges = async (): Promise<string[]> => {
  try {
    const collegesRef = collection(db, 'colleges');
    const querySnapshot = await getDocs(collegesRef);
    
    if (!querySnapshot.empty) {
      return querySnapshot.docs.map(doc => doc.data().name);
    } else {
      // Default colleges if none exist in database
      return [
        "Harvard University",
        "Stanford University",
        "Massachusetts Institute of Technology",
        "California Institute of Technology",
        "University of Cambridge",
        "University of Oxford",
        "Columbia University",
        "University of Chicago",
        "Princeton University",
        "Yale University"
      ];
    }
  } catch (error: any) {
    console.error("Error fetching colleges:", error);
    
    // Return default colleges if there's an error
    return [
      "Harvard University",
      "Stanford University",
      "Massachusetts Institute of Technology",
      "California Institute of Technology",
      "University of Cambridge",
      "University of Oxford",
      "Columbia University",
      "University of Chicago",
      "Princeton University",
      "Yale University"
    ];
  }
};