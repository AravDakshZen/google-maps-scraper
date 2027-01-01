"use client";

import dynamic from "next/dynamic";

import "@/sections/navigation-and-wallet-hero/style.css";
import "@/sections/explore-ethereum/style.css";
import "@/sections/send-receive-and-swap/style.css";
import "@/sections/wallet-capabilities/style.css";
import "@/sections/nft-experience/style.css";
import "@/sections/watch-wallets/style.css";
import "@/sections/understand-wallet-activity/style.css";
import "@/sections/wallet-security/style.css";
import "@/sections/onboarding-and-wallet/style.css";
import "@/sections/latest-from-family/style.css";
import "@/sections/details-and-real-time/style.css";
import "@/sections/protect-your-assets/style.css";
import "@/sections/organise-your-wallet/style.css";
import "@/sections/see-everything-clearly/style.css";
import "@/sections/friends-of-family/style.css";
import "@/sections/frequently-asked-questions/style.css";
import "@/sections/explore-family-download-call/style.css";
import "@/sections/footer/style.css";

const NavigationAndWalletHero = dynamic(() => import("@/sections/navigation-and-wallet-hero/App.jsx"), { ssr: false });
const ExploreEthereum = dynamic(() => import("@/sections/explore-ethereum/App.jsx"), { ssr: false });
const SendReceiveAndSwap = dynamic(() => import("@/sections/send-receive-and-swap/App.jsx"), { ssr: false });
const WalletCapabilities = dynamic(() => import("@/sections/wallet-capabilities/App.jsx"), { ssr: false });
const NftExperience = dynamic(() => import("@/sections/nft-experience/App.jsx"), { ssr: false });
const WatchWallets = dynamic(() => import("@/sections/watch-wallets/App.jsx"), { ssr: false });
const UnderstandWalletActivity = dynamic(() => import("@/sections/understand-wallet-activity/App.jsx"), { ssr: false });
const WalletSecurity = dynamic(() => import("@/sections/wallet-security/App.jsx"), { ssr: false });
const OnboardingAndWallet = dynamic(() => import("@/sections/onboarding-and-wallet/App.jsx"), { ssr: false });
const LatestFromFamily = dynamic(() => import("@/sections/latest-from-family/App.jsx"), { ssr: false });
const DetailsAndRealTime = dynamic(() => import("@/sections/details-and-real-time/App.jsx"), { ssr: false });
const ProtectYourAssets = dynamic(() => import("@/sections/protect-your-assets/App.jsx"), { ssr: false });
const OrganiseYourWallet = dynamic(() => import("@/sections/organise-your-wallet/App.jsx"), { ssr: false });
const SeeEverythingClearly = dynamic(() => import("@/sections/see-everything-clearly/App.jsx"), { ssr: false });
const FriendsOfFamily = dynamic(() => import("@/sections/friends-of-family/App.jsx"), { ssr: false });
const FrequentlyAskedQuestions = dynamic(() => import("@/sections/frequently-asked-questions/App.jsx"), { ssr: false });
const ExploreFamilyDownloadCall = dynamic(() => import("@/sections/explore-family-download-call/App.jsx"), { ssr: false });
const Footer = dynamic(() => import("@/sections/footer/App.jsx"), { ssr: false });

const GLOBAL_THEME_VARS: React.CSSProperties & Record<string, string> = {
  background: "#ffffff",
  color: "#343433",
  minHeight: "100vh",
  overflowX: "hidden",
  "--app-green": "#34C759",
  "--app-gray": "#747484",
  "--app-blue": "#018DFF",
  "--app-pink": "#F966AC",
  "--graphic-green": "#44C67F",
  "--graphic-blue": "#7DC4FF",
  "--graphic-blue-alt": "#4DAFFF",
  "--graphic-blue-pale": "#8ECCFF",
  "--graphic-blue-pale-alt": "#6DBDFF",
  "--graphic-purple": "#5F5DE7",
  "--graphic-yellow": "#FFCF7B",
  "--graphic-gold": "#F5B442",
  "--graphic-gold-alt": "#FFA620",
  "--graphic-yellow-pale": "#F6F4EF",
  "--graphic-black": "#343433",
  "--graphic-gray": "#E2D6C5",
  "--graphic-stone": "#F2EBE0",
  "--graphic-orange": "#FF5310",
  "--graphic-outline": "#B2A79A",
  "--pocket": "#52CB58",
  "--heading": "#343433",
  "--body": "#494440",
  "--body-muted": "#848281",
  "--gray": "#747484",
  "--gray-light": "#f2f0ed",
  "--beige": "#FBFAF9",
  "--beige-dark": "#EAEAEA",
  "--focus": "#848281",
  "--white": "#FFFFFF",
  "--blue": "#3784F4",
  "--blue-light": "#EEFBFD",
  "--green": "#44C67F",
  "--yellow": "#FFBE4C",
  "--gold": "#CA9230",
  "--orange": "#FF5310",
  "--orange-dark": "#ff2b00",
  "--red": "#EF4444",
  "--purple": "#9553F9",
  "--twitter-blue": "#343433",
};

export function FamilyHomepage() {
  return (
    <div style={GLOBAL_THEME_VARS}>
      <div className="navigation-and-wallet-hero-root"><NavigationAndWalletHero /></div>
      <div className="explore-ethereum-root"><ExploreEthereum /></div>
      <div className="send-receive-and-swap-root"><SendReceiveAndSwap /></div>
      <div className="wallet-capabilities-root"><WalletCapabilities /></div>
      <div className="nft-experience-root"><NftExperience /></div>
      <div className="watch-wallets-root"><WatchWallets /></div>
      <div className="understand-wallet-activity-root"><UnderstandWalletActivity /></div>
      <div className="wallet-security-root"><WalletSecurity /></div>
      <div className="onboarding-and-wallet-root"><OnboardingAndWallet /></div>
      <div className="latest-from-family-root"><LatestFromFamily /></div>
      <div className="details-and-real-time-root"><DetailsAndRealTime /></div>
      <div className="protect-your-assets-root"><ProtectYourAssets /></div>
      <div className="organise-your-wallet-root"><OrganiseYourWallet /></div>
      <div className="see-everything-clearly-root"><SeeEverythingClearly /></div>
      <div className="friends-of-family-root"><FriendsOfFamily /></div>
      <div className="frequently-asked-questions-root"><FrequentlyAskedQuestions /></div>
      <div className="explore-family-download-call-root"><ExploreFamilyDownloadCall /></div>
      <div className="footer-root"><Footer /></div>
    </div>
  );
}
