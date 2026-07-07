export const metadata = { title: 'Offline – ChatCart' };
export default function Offline(){
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-6 text-center">
      <div>
        <div className="text-[44px]">📴</div>
        <h1 className="text-[22px] font-[800] mt-2">You’re offline</h1>
        <p className="text-[13.5px] text-ccmuted mt-1 max-w-sm mx-auto">
          ChatCart works offline for browsed listings. Reconnect to chat, post, or search live.
          Your drafts are saved locally.
        </p>
        <div className="text-[11.5px] text-ccmuted mt-4">PWA • cached via Service Worker • OpenStreetMap tiles cached</div>
      </div>
    </div>
  );
}
