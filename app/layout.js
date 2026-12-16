import './globals.css';

export const metadata = {
  title: 'MojiPop Studio — iOS-Style Icons, Characters & Video Maker',
  description: 'Generate glossy iOS-style squircle icons and cute characters in your browser, make a video, and download full packs.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
