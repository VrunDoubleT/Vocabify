import {Route, Routes} from 'react-router-dom'
import {Suspense, lazy} from 'react'
import './App.css'
import {HeaderLayout} from './components/layouts'

// ⚡ Lazy load từng trang
const EnglishListeningApp = lazy(() => import('./components/EnglishListeningApp'))
const TopicManager = lazy(() => import('./components/topics/TopicManager'))
const ListeningManager = lazy(() => import('./components/listenings/ListeningManager'))
const ListeningCreator = lazy(() => import('./components/listenings/ListeningCreator'))
const ListeningPractice = lazy(() => import('./components/listenings/ListeningPractice'))
const VocabHome = lazy(() => import('./components/vocab/VocabHome'))

function App() {
    return (
        <Suspense fallback={<div className="text-white text-center mt-10">Loading...</div>}>
            <Routes>
                <Route path="/" element={<HeaderLayout />}>
                    <Route index element={<EnglishListeningApp />} />
                    <Route index path="vocab-manager" element={<VocabHome />} />
                    <Route path="topic-manager" element={<TopicManager />} />
                    <Route path="listening-manager" element={<ListeningManager />} />
                    <Route
                        path="listening-manager/listening-creator"
                        element={<ListeningCreator />}
                    />
                    <Route
                        path="listening-manager/listening-practice"
                        element={<ListeningPractice />}
                    />
                </Route>
            </Routes>
        </Suspense>
    )
}

export default App
