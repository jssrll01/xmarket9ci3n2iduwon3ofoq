import ReferralLeaders from './pages/fx/ReferralLeaders';
import XCoin from './XCoin';
import PinHost from './components/PinHost';
import ChangePin from './pages/ChangePin';
import MarketShop from './pages/MarketShop';
import Articles from './pages/Articles';
import React from 'react';
import LiveRoutes from './components/LiveRoutes';
import { PageTransition } from './lib/motion';
import { Routes, Route, Navigate } from 'react-router-dom';
import CreatorStudio from './pages/CreatorStudio';
import CreatorReferrals from './pages/CreatorReferrals';
import CreatorFollowers from './pages/CreatorFollowers';
import CreatorTask from './pages/CreatorTask';
import CreatorTasks from './pages/CreatorTasks';
import CreatorHistory from './pages/CreatorHistory';
import CreatorEarnings from './pages/CreatorEarnings';
import SearchPage from './pages/SearchPage';
import XwSend from './pages/xw/XwSend';
import XwLoad from './pages/xw/XwLoad';
import XwWithdrawPage from './pages/xw/XwWithdrawPage';
import XwBank from './pages/xw/XwBank';
import XwHistory from './pages/xw/XwHistory';
import XwQr from './pages/xw/XwQr';
import XwNfc from './pages/xw/XwNfc';
import XwNfcPay from './pages/xw/XwNfcPay';
import { CartProvider } from './CartContext';
import { ToastProvider } from './components/Toast';
import useScrollTop from './hooks/useScrollTop';
import LandingPage from './landing/App';
import Home from './pages/Home';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import EmbedProduct from './pages/EmbedProduct';
import EmbedBuilder from './pages/EmbedBuilder';
import Notifications from './pages/Notifications';
import CustomerService from './pages/CustomerService';
import Help from './pages/Help';
import HelpArticle from './pages/help/HelpArticle';
import MyDownloads from './pages/MyDownloads';
import More from './pages/More';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Refund from './pages/Refund';
import Showcase from './pages/Showcase';
import PlayTime from './pages/playtime/PlayTime';
import PlaySpin from './pages/playtime/Spin';
import PlayBox from './pages/playtime/MysteryBox';
import PlayExchange from './pages/playtime/Exchange';
import PlayHistory from './pages/playtime/History';
import PlayAirdrop from './pages/playtime/Airdrop';
import CreatorEditProfile from './pages/CreatorEditProfile';
import CreatorShareCard from './pages/CreatorShareCard';
import DmInbox, { DmChat } from './pages/DirectMessages';
import PriceDrops, { PriceDropBuy, PriceDropOrder } from './pages/xf/PriceDrops';
import DigitalProducts from './pages/xf/DigitalProducts';
import DemandPolls from './pages/xf/DemandPolls';
import PollResults from './pages/xf/PollResults';
import Sponsorships from './pages/xf/Sponsorships';
import SponsorDonors from './pages/xf/SponsorDonors';
import DigitalHub from './pages/xf/DigitalHub';
import LaunchPopups from './components/LaunchPopups';
import Xwallet from './pages/Xwallet';
import XwalletTopup from './pages/XwalletTopup';
import Xcards from './pages/Xcards';
import GlobalChat from './pages/GlobalChat';
import Socials from './pages/Socials';
import SocialsCreator from './pages/SocialsCreator';
import SocialsComments from './pages/SocialsComments';
import SocialsPost from './pages/SocialsPost';
import CreatorNewPost from './pages/CreatorNewPost';
import CreatorPostHistory from './pages/CreatorPostHistory';
import Vip from './pages/Vip';
import SocialBooster from './pages/SocialBooster';
import MyBoostOrders from './pages/MyBoostOrders';
import SocialBoosterEntry from './components/SocialBoosterEntry';
import YtGate from './yt/YtGate';
import YtRoot from './yt/YtRoot';
import ChatSearch from './pages/ChatSearch';
import VideoViewer from './pages/VideoViewer';
import CreatorNewVideo from './pages/CreatorNewVideo';
import CreatorCreate from './pages/CreatorCreate';
import BottomNav from './components/BottomNav';
import MyReports from './pages/report/MyReports';
import BugReport from './pages/report/BugReport';
import OrderReport from './pages/report/OrderReport';
import ShopReport from './pages/report/ShopReport';
import ContentReport from './pages/report/ContentReport';
import SecurityReport from './pages/report/SecurityReport';
import Vouchers from './pages/Vouchers';
import Mall from './pages/Mall';
import Advertising from './pages/Advertising';
import OffPlatformAds from './pages/OffPlatformAds';
import Coins from './pages/Coins';
import MegaVoucher from './pages/MegaVoucher';
import Xupport from './pages/Xupport';
import Settings from './pages/Settings';
import SignUp from './pages/SignUp';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';
import SellerProfile from './pages/SellerProfile';
import Rewards from './pages/Rewards';
import Following from './pages/Following';
import Account from './pages/Account';
import Wishlist from './pages/Wishlist';
import SignIn from './pages/SignIn';
import ForgotPassword from './pages/ForgotPassword';
import { AuthProvider } from './context/AuthContext';
import NotFound from './pages/NotFound';
import ErrorBoundary from './components/ErrorBoundary';
import PushPrompt from './components/PushPrompt';
import { setupForegroundHandler } from './lib/fcm';
import RequestMoney from './pages/RequestMoney';
import PayRequest from './pages/PayRequest';
import ScheduledTransfers from './pages/ScheduledTransfers';
import DeviceWatch from './components/DeviceWatch';

function Router() {
  useScrollTop();

  // Foreground FCM handler — safe here because this Router is inside AuthProvider
  React.useEffect(() => {
    let cleanup = () => {};
    setupForegroundHandler((payload) => {
      const title = payload.notification?.title || 'XMARKET';
      const body  = payload.notification?.body  || '';
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(title, {
          body,
          icon: '/icons/icon-192.png',
          tag: payload.data?.tag || undefined,
        });
      }
    }).then((fn) => { if (typeof fn === 'function') cleanup = fn; });
    return () => cleanup();
  }, []);

  return (
    <>
<PinHost />
<DeviceWatch />

      <PageTransition><LiveRoutes><Routes>
        <Route path="/preferences" element={<Navigate to="/settings" replace />} />
          <Route path="/request-money" element={<RequestMoney />} />
          <Route path="/pay/:token" element={<PayRequest />} />
          <Route path="/scheduled-transfers" element={<ScheduledTransfers />} />
          <Route path="/landing-page" element={<LandingPage />} />
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/customer-service" element={<CustomerService />} />
        <Route path="/help" element={<Help />} />
        <Route path="/help/:slug" element={<HelpArticle />} />
        <Route path="/downloads" element={<MyDownloads />} />
        <Route path="/more" element={<More />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/addresses" element={<Navigate to="/" replace />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/tracking-orders" element={<Navigate to="/orders" replace />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="/store/:store" element={<SellerProfile />} />
        <Route path="/rewards" element={<Rewards />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/embed/:id" element={<EmbedProduct />} />
        <Route path="/embed-builder" element={<EmbedBuilder />} />
        <Route path="/creator-studio" element={<CreatorStudio />} />
        <Route path="/creator-studio/referrals" element={<CreatorReferrals />} />
        <Route path="/creator-studio/followers" element={<CreatorFollowers />} />
        <Route path="/creator-studio/tasks/:id" element={<CreatorTask />} />
        <Route path="/creator-studio/tasks" element={<CreatorTasks />} />
        <Route path="/creator-studio/history" element={<CreatorHistory />} />
        <Route path="/creator-studio/earnings" element={<CreatorEarnings />} />
        <Route path="/returns" element={<Navigate to="/" replace />} />
        <Route path="/bundles" element={<Navigate to="/" replace />} />
        <Route path="/flash-sale" element={<Navigate to="/" replace />} />
        <Route path="/xmall" element={<Navigate to="/" replace />} />
        <Route path="/savemore" element={<Navigate to="/" replace />} />
        <Route path="/fashion" element={<Navigate to="/" replace />} />
        <Route path="/groceries" element={<Navigate to="/" replace />} />
        <Route path="/sports-outdoors" element={<Navigate to="/" replace />} />
        <Route path="/books-stationery" element={<Navigate to="/" replace />} />
        <Route path="/payday-sale" element={<Navigate to="/" replace />} />
        <Route path="/pre-loved" element={<Navigate to="/" replace />} />
        <Route path="/play-time" element={<PlayTime />} />
        <Route path="/play-time/airdrop/:tier" element={<PlayAirdrop />} />
        <Route path="/play-time/spin" element={<PlaySpin />} />
        <Route path="/play-time/mystery-box" element={<PlayBox />} />
        <Route path="/play-time/exchange" element={<PlayExchange />} />
        <Route path="/play-time/history" element={<PlayHistory />} />
        <Route path="/xwallet" element={<Xwallet />} />
        <Route path="/xwallet/topup" element={<XwalletTopup />} />
        <Route path="/xwallet/send" element={<XwSend />} />
        <Route path="/xwallet/load" element={<XwLoad />} />
        <Route path="/game-credits" element={<Navigate to="/" replace />} />
        <Route path="/xwallet/withdraw" element={<XwWithdrawPage />} />
        <Route path="/xwallet/bank" element={<XwBank />} />
        <Route path="/xwallet/history" element={<XwHistory />} />
        <Route path="/xwallet/qr" element={<XwQr />} />
        <Route path="/xwallet/nfc" element={<XwNfc />} />
        <Route path="/xwallet/nfc-pay" element={<XwNfcPay />} />
        <Route path="/xcards" element={<Xcards />} />
        <Route path="/price-drops" element={<PriceDrops />} />
        <Route path="/price-drops/:id/buy" element={<PriceDropBuy />} />
        <Route path="/price-drops/order/:oid" element={<PriceDropOrder />} />
        <Route path="/digital-products" element={<DigitalProducts />} />
        <Route path="/demand-polls" element={<DemandPolls />} />
        <Route path="/demand-polls/results" element={<PollResults />} />
        <Route path="/sponsorships" element={<Sponsorships />} />
        <Route path="/sponsorships/donors" element={<SponsorDonors />} />
        <Route path="/digital-hub" element={<><DigitalHub /><SocialBoosterEntry /></>} />
        <Route path="/referral-leaders" element={<ReferralLeaders />} />
        <Route path="/global-chat" element={<GlobalChat />} />
        <Route path="/chat-search" element={<ChatSearch />} />
        <Route path="/socials" element={<Socials />} />
        <Route path="/xwallet/change-pin" element={<ChangePin />} />
        <Route path="/market-shop" element={<MarketShop />} />
        <Route path="/articles" element={<Articles />} />
        <Route path="/socials/creator/:username" element={<SocialsCreator />} />
        <Route path="/socials/video/:id" element={<VideoViewer />} />
        <Route path="/creator-studio/video" element={<CreatorNewVideo />} />
        <Route path="/creator-studio/create" element={<CreatorCreate />} />
        <Route path="/socials/post/:id/comments" element={<SocialsComments />} />
        <Route path="/socials/post/:id" element={<SocialsPost />} />
        <Route path="/creator-studio/post" element={<CreatorNewPost />} />
        <Route path="/creator-studio/posts" element={<CreatorPostHistory />} />
        <Route path="/creator-studio/profile" element={<CreatorEditProfile />} />
        <Route path="/creator-studio/share-card" element={<CreatorShareCard />} />
        <Route path="/messages" element={<DmInbox />} />
        <Route path="/messages/:tid" element={<DmChat />} />
        <Route path="/vip" element={<Vip />} />
        <Route path="/social-booster" element={<SocialBooster />} />
        <Route path="/my-boost-orders" element={<MyBoostOrders />} />
        <Route path="/yt/*" element={<YtGate><YtRoot /></YtGate>} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/report/bug" element={<BugReport />} />
        <Route path="/report/order" element={<OrderReport />} />
        <Route path="/report/shop" element={<ShopReport />} />
        <Route path="/report/content" element={<ContentReport />} />
        <Route path="/report/security" element={<SecurityReport />} />
        <Route path="/following" element={<Following />} />
        <Route path="/account" element={<Account />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/refund" element={<Refund />} />
        <Route path="/mall" element={<Mall />} />
        <Route path="/advertising" element={<Advertising />} />
        <Route path="/off-platform-ads" element={<OffPlatformAds />} />
        <Route path="/coins" element={<Coins />} />
        <Route path="/mega-voucher" element={<MegaVoucher />} />
        <Route path="/support" element={<Xupport />} />
        <Route path="*" element={<NotFound />} />
      <Route path="/xcoin" element={<XCoin />} />
</Routes></LiveRoutes></PageTransition>
      <LaunchPopups />
      <BottomNav />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <ToastProvider>
          <ErrorBoundary>
            <Router />
          </ErrorBoundary>
        </ToastProvider>
      </CartProvider>
    </AuthProvider>
  );
}

// fx-patched
