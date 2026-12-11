import { useState } from 'react'
import { useStore } from '../context/StoreContext.jsx'

export default function CommunityPage() {
  const [tab, setTab] = useState('Mentions') // Mentions | Replies | Spaces
  const [channel, setChannel] = useState('General')
  const [post, setPost] = useState('')
  //const [feed, setFeed] = useState(community.posts)
  const { store, addComment } = useStore()


  const courseDiscussions = store.courses.map((c) => ({
    title: c.title,
    courseId: c.id,
    unread: 0,
  }))

  const activeCourseId =
    channel === 'General' ? null : courseDiscussions.find((d) => d.title === channel)?.courseId

 const feed = store.comments
    .filter((cm) => (activeCourseId ? cm.courseId === activeCourseId : true))
    .map((cm) => {
      const u = store.users.find((x) => x.id === cm.userId)
      return {
        id: cm.id,
        author: u?.name || (cm.userId === 'you' ? 'You' : 'User'),
        avatar: u?.avatar || `https://i.pravatar.cc/60?u=${encodeURIComponent(cm.userId)}`,
        timestamp: new Date(cm.createdAt).toLocaleDateString(),
        content: cm.text,
        likes: 0,
        replies: 0,
        comments: 0,
      }
    })

  const submit = (e) => {
    e.preventDefault()
    if (!post.trim()) return
    if (!activeCourseId) {
      alert('Pick a course channel on the left before posting.')
      return
    }
    addComment({
      courseId: activeCourseId,
      userId: 'you',
      text: post.trim(),
    })
    setPost('')
  }

  return (
    <div className="max-w-[1300px] mx-auto grid grid-cols-[220px_1fr_240px] gap-6 px-6 py-8 min-h-screen">
      {/* Left sidebar */}
      <aside className="text-sm">
        <div className="space-y-1 mb-6">
          {['Mentions', 'Replies'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`w-full text-left px-3 py-2 rounded ${tab === t ? 'bg-cyan/15 text-navy font-medium' : 'text-gray-700 hover:bg-gray-100'}`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="text-[11px] font-bold text-gray-500 tracking-wider mb-2">SPACES</div>
        <button
          onClick={() => setChannel('General')}
          className={`w-full text-left px-3 py-2 rounded ${
            channel === 'General' ? 'bg-cyan/15 text-navy font-medium' : 'text-gray-700 hover:bg-gray-100'
          }`}
        >
          General
        </button>

        <div className="text-[11px] font-bold text-gray-500 tracking-wider mt-5 mb-2">COURSE DISCUSSIONS</div>
        <div className="space-y-0.5 max-h-[400px] overflow-y-auto">
          {courseDiscussions.map((d) => (
            <button
              key={d.courseId}
              onClick={() => setChannel(d.title)}
              className={`w-full flex items-center justify-between text-left text-xs px-3 py-2 rounded ${
                channel === d.title ? 'bg-cyan/15 text-navy font-medium' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <span className="truncate pr-2">{d.title}</span>
              {d.unread > 0 && (
                <span className="bg-cyan text-white text-[10px] rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                  {d.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      </aside>

      {/* Feed */}
      <main>
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-navy text-lg font-semibold"># {channel}</h1>
          <span className="text-xs text-gray-500">Community</span>
        </div>

        <form onSubmit={submit} className="bg-white border border-gray-200 rounded-lg mb-6">
          <textarea
            value={post}
            onChange={(e) => setPost(e.target.value)}
            placeholder="Ask a question or share your thoughts with the community…"
            rows={3}
            className="w-full px-4 py-3 text-sm outline-none resize-none rounded-t-lg"
          />
          <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100">
            <div className="flex gap-3 text-gray-500">
              <button type="button" title="Emoji">🙂</button>
              <button type="button" title="Attach">📎</button>
              <button type="button" title="Bold" className="font-bold">B</button>
              <button type="button" title="AI assist" className="text-cyan">✨</button>
            </div>
            <button type="submit" className="btn-primary text-sm">Post</button>
          </div>
        </form>

        <div className="space-y-4">
          {feed.map((p) => (
            <article key={p.id} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <img src={p.avatar} alt="" className="w-8 h-8 rounded-full" />
                <div>
                  <div className="text-navy text-sm font-medium">{p.author}</div>
                  <div className="text-[11px] text-gray-500">{p.timestamp}</div>
                </div>
              </div>
              <p className="text-sm text-gray-800 leading-relaxed">{p.content}</p>
              <div className="flex gap-6 mt-3 text-xs text-gray-500">
                <button className="hover:text-cyan">♥ {p.likes}</button>
                <button className="hover:text-cyan">↩ {p.replies}</button>
                <button className="hover:text-cyan">💬 {p.comments}</button>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Right sidebar */}
      <aside>
        <input
          placeholder="Search…"
          className="w-full text-sm border border-gray-200 rounded-md px-3 py-2 mb-4 outline-none focus:ring-2 focus:ring-cyan"
        />
        <div className="text-[11px] font-bold text-gray-500 tracking-wider mb-2">ONLINE</div>
        <div className="space-y-2">
          {store.users.slice(0, 5).map((m) => (
            <div key={m.id} className="flex items-center gap-2 text-xs text-gray-700">
              <img src={m.avatar} alt="" className="w-6 h-6 rounded-full" />
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              {m.name}
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}