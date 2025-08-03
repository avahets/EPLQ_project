# EPLQ: Efficient Privacy-Preserving Location-Based Query System

## Overview

EPLQ (Efficient Privacy-Preserving Location-Based Query) is a secure and efficient system for location-based services that protects user privacy through advanced encryption techniques. This project implements spatial range queries for Points of Interest (POIs) while ensuring location data remains encrypted throughout the entire process.

## Features

- **End-to-End Encryption**: Location data is encrypted before leaving the user's device
- **Privacy-Preserving Search**: Find POIs without revealing your actual location
- **Spatial Range Queries**: Search for locations within a specific radius
- **Efficient Tree Index**: Optimized search through a privacy-preserving tree structure
- **User Authentication**: Secure account creation and management
- **Role-Based Access**: Separate interfaces for users and administrators

## Technology Stack

- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui components
- **Backend**: Firebase (Authentication, Firestore)
- **Encryption**: Custom predicate-only encryption system for inner product range
- **Other Tools**: React Router, React Hook Form, Zod for validation

## Project Structure

- `/src/components/eplq`: EPLQ-specific UI components
- `/src/lib/crypto`: Cryptographic functions for privacy-preserving operations
- `/src/lib/firebase`: Firebase integration and data management
- `/src/lib/context`: Application context providers
- `/src/pages`: Application pages for different user roles
- `/src/utils`: Utility functions and helpers

## System Modules

### Admin Module

- User management
- POI management (add, view, delete)
- System statistics

### User Module

- Account management
- Secure POI search
- Privacy settings

## How It Works

1. **Data Encryption**: Location data is encrypted using our predicate-only encryption system before being stored.
2. **Efficient Indexing**: A privacy-preserving tree index structure organizes encrypted data for fast retrieval.
3. **Secure Querying**: When searching, a special token is generated that can check location proximity without revealing the actual location.
4. **Result Decryption**: Only matching results are decrypted on the user's device.

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- pnpm package manager
- Firebase account

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/eplq-system.git
cd eplq-system
```

2. Install dependencies
```bash
pnpm install
```

3. Create a Firebase project and update the configuration in `src/lib/firebase/config.ts`

4. Start the development server
```bash
pnpm run dev
```

### Building for Production

```bash
pnpm run build
```

## Security Features

- **Predicate-only Encryption**: Allows checking if a position is within a specific area without revealing coordinates
- **Privacy-Preserving Tree Index**: Improves query performance while maintaining privacy
- **Secure Authentication**: Firebase authentication with role-based access control
- **Logging**: Comprehensive logging for security monitoring and debugging

## Testing

The application includes test cases for:

1. Encryption and decryption operations
2. Spatial index functionality
3. Query performance under various conditions
4. Authentication flow security

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- This project implements concepts from research on privacy-preserving location-based services
- Built using shadcn/ui components library
