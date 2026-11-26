# Travel Diary

## Project Overview

Travel Diary is a Progressive Web Application (PWA) developed for COMP10013 Coursework 1. It allows users to record their travel experiences, save photos and record their current location.

The application is designed to provide a simple and user-friendly way to manage travel memories on desktop and mobile devices.

## Main Features

- Create new travel entries.
- View saved travel memories.
- Edit existing travel entries.
- Delete unwanted travel entries.
- Search entries by title or location.
- Sort entries by travel date.
- Filter entries by date.
- Get the current location using GPS.
- Take photos using the device camera.
- Upload photos from the device.
- Preview and remove photos.
- Save travel records and photos locally.
- Access the application offline.
- Install the application as a PWA.

## Device APIs

### Geolocation API

The Geolocation API allows users to obtain their current latitude and longitude. The location information can be added to a travel entry.

### Camera API

The MediaDevices API allows users to access the device camera, preview the camera stream and capture photos for their travel entries.

Both features require permission from the user.

## Technologies Used

- React
- JavaScript
- HTML5
- CSS3
- Vite
- LocalStorage
- IndexedDB
- Service Worker
- Web App Manifest
- Git and GitHub

## Installation

Clone the repository:

```bash
git clone https://github.com/leyanyang724/Travel-Diary.git
```

Open the project folder:

```bash
cd Travel-Diary
```

Install the required dependencies:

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

Preview the production version:

```bash
npm run preview
```

Open:

http://localhost:4173/

## How to Use

1. Enter a trip title.
2. Enter a location or use the current location button.
3. Select the travel date.
4. Write a description of the travel experience.
5. Take or upload a photo if required.
6. Click Save Entry.
7. View the saved entry in My Travel Memories.
8. Use the Edit or Delete button to manage existing entries.
9. Use the search and filter options to find specific entries.

## PWA Installation

The application can be installed through a compatible web browser.

Open the production version of the application and select the install option in the browser.

Once installed, Travel Diary can be opened in a separate application window.

## Offline Support

The application uses a service worker to cache essential application files.

After the initial online visit, users can access cached application resources and manage locally stored travel entries without an internet connection.

## Data Storage

Travel entry information is stored locally using LocalStorage.

Photos are stored using IndexedDB.

This allows users to keep their travel memories after refreshing or closing the application.

## Limitations

- Camera and location features require user permission.
- Device API support may vary between browsers.
- Location accuracy depends on the device and environment.
- Data is stored locally and is not synchronised between devices.
- Clearing browser storage may remove saved travel memories.
- Mobile installation and compatibility require further device testing.

## Future Improvements

- Cloud-based data storage.
- Interactive travel maps.
- User accounts and authentication.
- Multiple photos for each travel entry.
- Export and backup functionality.

## Module Information

Module: COMP10013

Assessment: Coursework 1

Project: Travel Diary
