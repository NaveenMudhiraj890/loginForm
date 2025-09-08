# CRM Login Page

A modern, responsive login page for a Customer Relationship Management (CRM) system built with React and Bootstrap.

## Features

- **Modern UI Design**: Clean, professional interface with gradient backgrounds and smooth animations
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile devices
- **Form Validation**: Real-time validation for email and password fields
- **Loading States**: Visual feedback during login process
- **Accessibility**: Proper focus management and keyboard navigation
- **Security Features**: Password requirements and remember me functionality
- **Error Handling**: User-friendly error messages and validation feedback

## Technologies Used

- **React 19.1.1**: Modern React with hooks
- **Bootstrap 5.3.8**: Responsive UI framework
- **React Bootstrap 2.10.10**: Bootstrap components for React
- **Vite**: Fast build tool and development server
- **CSS3**: Custom styling with animations and responsive design

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository or navigate to the project directory
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Building for Production

Create a production build:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   ├── LoginPage.jsx      # Main login component
│   └── LoginPage.css      # Login page styles
├── App.jsx                # Main app component
├── main.jsx              # Application entry point
└── index.css             # Global styles
```

## Features Overview

### Login Form
- Email validation with proper format checking
- Password validation (minimum 6 characters)
- Remember me checkbox
- Forgot password link
- Loading spinner during authentication

### Design Elements
- Split-screen layout with branding on the left
- Gradient backgrounds and modern card design
- Smooth animations and hover effects
- Mobile-responsive design
- Professional color scheme

### User Experience
- Real-time form validation
- Clear error messages
- Loading states for better feedback
- Accessible form controls
- Keyboard navigation support

## Demo Credentials

For testing purposes, you can use any valid email format and any password with at least 6 characters.

Example:
- Email: `user@example.com`
- Password: `password123`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please contact the development team.