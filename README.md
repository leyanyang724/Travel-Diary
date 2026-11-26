# Travel Diary

## Project Overview

Travel Diary is a Progressive Web App (PWA) developed using React and Vite for COMP10013 Coursework 1.

The application allows users to record travel experiences, capture photos and save their current location. It can be installed on a mobile device and supports offline access.

## Main Features

- Create, view, edit and delete travel entries.
- Obtain the current location using the Geolocation API.
- Capture photos using the device camera.
- Upload, preview and remove photos.
- Search travel memories by title or location.
- Sort and filter entries by date.
- Display the total number of entries and entries with photos.
- Store travel information using LocalStorage.
- Store photos using IndexedDB.
- Support mobile installation and offline access.
- Responsive design for mobile and desktop devices.

## Technologies Used

- React
- JavaScript
- HTML and CSS
- Vite
- Geolocation API
- MediaDevices API
- LocalStorage
- IndexedDB
- Service Worker
- Vite PWA Plugin
- GitHub
- Vercel

## Installation and Local Development

Node.js and npm are required to run the project locally.

Clone the repository:

```bash
git clone https://github.com/leyanyang724/Travel-Diary.git
```

Open the project folder:

```bash
cd Travel-Diary
```

Install the dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Production Build

Build the application:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## How to Use

1. Open the Travel Diary application.
2. Enter a trip title, location, date and description.
3. Use the location button to obtain current coordinates.
4. Capture or upload a photo if required.
5. Click Save Entry.
6. View, search, edit or delete saved travel entries.

## Mobile Installation

1. Open the deployed application in Safari on an iPhone.
2. Tap the Share button.
3. Select Add to Home Screen.
4. Open Travel Diary from the home screen.

Camera and location features require device permissions.

## Offline Support

The application uses a Service Worker and Workbox to cache application files. After an initial successful online load and caching, saved travel memories can be accessed offline.

Travel information and photos are stored locally on the user's device. Data is not synchronised between different devices.

## Live Application

https://travel-diary-chi-two.vercel.app/

## Coursework Information

Module: COMP10013

Assessment: Coursework 1

Project: Travel Diary
