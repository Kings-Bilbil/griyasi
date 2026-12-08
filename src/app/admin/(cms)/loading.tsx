export default function AdminCmsLoading() {
  return (
    <div className="cms-panel-enter space-y-6 animate-pulse">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-2">
          <div className="h-8 w-56 rounded-xl bg-[#E4E4E0]" />
          <div className="h-4 w-80 max-w-full rounded-lg bg-[#EAEAE6]" />
        </div>
        <div className="h-11 w-40 rounded-full bg-[#F26A1B]/25" />
      </div>

      <div className="bg-white rounded-[24px] p-6 space-y-5 border border-[#E5E5E2]">
        <div className="h-6 w-48 rounded-lg bg-[#EAEAE6]" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-12 rounded-xl bg-[#F2F2EE]" />
          <div className="h-12 rounded-xl bg-[#F2F2EE]" />
        </div>
        <div className="h-28 rounded-xl bg-[#F2F2EE]" />
        <div className="h-12 w-3/4 rounded-xl bg-[#F2F2EE]" />
      </div>

      <div className="bg-white rounded-[24px] p-6 space-y-4 border border-[#E5E5E2]">
        <div className="h-6 w-44 rounded-lg bg-[#EAEAE6]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="h-24 rounded-2xl bg-[#F2F2EE]" />
          <div className="h-24 rounded-2xl bg-[#F2F2EE]" />
        </div>
      </div>
    </div>
  );
}
