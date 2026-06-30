import { Play, ExternalLink } from 'lucide-react';

export default function VideoSection({ recipeTitle }) {
  // Generate dynamic video search intents based on the specific recipe title
  const searchQuery = encodeURIComponent(`${recipeTitle} recipe`);

  const dynamicVideos = [
    {
      id: `search1`,
      title: `How to Make ${recipeTitle} - Quick & Easy`,
      duration: '5:00+',
      channel: 'YouTube Search',
      searchUrl: `https://www.youtube.com/results?search_query=${searchQuery}+quick+and+easy`,
      color: 'from-blue-400 to-indigo-500'
    },
    {
      id: `search2`,
      title: `${recipeTitle} - Full Step by Step Tutorial`,
      duration: '10:00+',
      channel: 'YouTube Search',
      searchUrl: `https://www.youtube.com/results?search_query=${searchQuery}+full+step+by+step`,
      color: 'from-emerald-400 to-teal-500'
    },
    {
      id: `search3`,
      title: `${recipeTitle} - Pro Chef Tips`,
      duration: '15:00+',
      channel: 'YouTube Search',
      searchUrl: `https://www.youtube.com/results?search_query=${searchQuery}+gordon+ramsay+or+pro+chef`,
      color: 'from-orange-400 to-red-500'
    },
  ];

  return (
    <div className="space-y-3 animate-slide-down">
      <h4 className="text-sm font-semibold text-gray-700">📺 Watch {recipeTitle} Tutorials</h4>

      {/* Video grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {dynamicVideos.map((video) => (
          <a
            key={video.id}
            href={video.searchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group text-left rounded-xl border border-gray-200 overflow-hidden hover:border-primary-300 hover:shadow-md transition-all block"
          >
            {/* Dynamic CSS Thumbnail Header */}
            <div className={`relative aspect-video bg-gradient-to-br ${video.color} flex flex-col items-center justify-center p-4 text-center overflow-hidden`}>
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors" />
              
              <h5 className="relative z-10 text-white font-bold text-lg leading-tight mb-2 opacity-90 group-hover:opacity-100 transition-opacity drop-shadow-md">
                {recipeTitle}
              </h5>

              <div className="relative z-10 w-12 h-12 bg-white/90 group-hover:bg-white rounded-full flex items-center justify-center shadow-lg transition-all transform group-hover:scale-110">
                <Play className="w-5 h-5 text-gray-800 ml-0.5" />
              </div>

              <span className="absolute bottom-2 right-2 z-10 px-1.5 py-0.5 bg-black/60 text-white font-medium text-xs rounded border border-white/20">
                {video.duration}
              </span>
              <span className="absolute top-2 right-2 z-10 p-1 bg-black/40 text-white rounded-full">
                <ExternalLink className="w-3 h-3" />
              </span>
            </div>

            {/* Video Meta Info */}
            <div className="p-3 bg-white">
              <p className="text-sm font-bold text-gray-800 line-clamp-2 leading-tight group-hover:text-primary-600 transition-colors">{video.title}</p>
              <p className="text-xs text-gray-500 mt-1.5 flex items-center gap-1 font-medium">
                {video.channel}
              </p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
