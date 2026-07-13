import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Silkscreen } from 'next/font/google';
import { ThemeProvider } from '@/lib/theme';
import { Ambient } from '@/components/layout/Ambient';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jbmono',
  display: 'swap',
});
const silkscreen = Silkscreen({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-silk',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'skillreview · 技能复盘 / 评估 / 分享市集',
  description: '把好用的 skill 沉淀下来，让经验不再只住在你一个人的配置里',
};

const noFlashScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="zh-CN"
      data-theme="light"
      className={`${inter.variable} ${jetbrainsMono.variable} ${silkscreen.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashScript }} />
      </head>
      <body>
        <ThemeProvider>
          <Ambient />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
