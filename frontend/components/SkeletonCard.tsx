export function SkeletonCard(){
  return (
    <div className="bg-white rounded-[20px] border border-[#e6ece9] overflow-hidden shadow-card">
      <div className="aspect-[4/3] shimmer" />
      <div className="p-[13px] space-y-[10px]">
        <div className="h-[14px] shimmer rounded" />
        <div className="h-[14px] w-3/4 shimmer rounded" />
        <div className="h-[20px] w-1/2 shimmer rounded" />
        <div className="h-[12px] w-2/3 shimmer rounded" />
      </div>
    </div>
  );
}
export function SkeletonGrid({count=10}:{count?:number}){
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-[12px] sm:gap-[16px]">
      {Array.from({length:count}).map((_,i)=><SkeletonCard key={i} />)}
    </div>
  );
}
