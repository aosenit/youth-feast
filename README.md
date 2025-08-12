# Love Feast App 🎁

A modern web application for organizing gift exchanges and love feast events. Built with React, TypeScript, and Supabase.

## Features

### 🎯 Core Functionality
- **Number Picking System**: Participants can pick numbers for the gift exchange
- **Gift & Food Matching**: Automated matching system for gift and food assignments
- **Real-time Updates**: Live updates when matches are created or events change
- **User Profiles**: Complete profile management with group assignments

### 👥 User Roles
- **Participants**: Can pick numbers, view matches, and manage profiles
- **Administrators**: Full event management, user administration, and system control

### 📱 Pages & Workflow
1. **Login/Authentication**: Secure user authentication via Supabase
2. **Profile Creation**: First-time users create their profiles
3. **Number Picking**: Select available numbers for the event
4. **Waiting Page**: Wait for event organizers to create matches
5. **Match Selection**: Admins assign gifts and food items to participants
6. **Match Reveal**: Participants see their gift assignments
7. **Admin Dashboard**: Complete event and user management

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Routing**: React Router DOM v7
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Backend**: Supabase (PostgreSQL + Auth)
- **State Management**: React Context + Custom Hooks
- **Notifications**: Custom Toast & Modal System
- **Build Tool**: Vite

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account and project

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd lovefeast