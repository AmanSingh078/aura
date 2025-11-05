import React from 'react';

export default function CollegeInfoPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">College Information</h1>
        <p className="text-lg mb-4">
          Welcome to the college information page. Here you can find details about various colleges and universities.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
          {/* Add college information cards here */}
          <div className="bg-card text-card-foreground rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-2">College Name 1</h2>
            <p className="text-muted-foreground">
              Brief description of the college and its programs.
            </p>
          </div>
          <div className="bg-card text-card-foreground rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-2">College Name 2</h2>
            <p className="text-muted-foreground">
              Brief description of the college and its programs.
            </p>
          </div>
          <div className="bg-card text-card-foreground rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-2">College Name 3</h2>
            <p className="text-muted-foreground">
              Brief description of the college and its programs.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}