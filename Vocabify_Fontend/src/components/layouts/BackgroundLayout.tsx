import {Outlet} from 'react-router-dom'
import {BackgroundImage} from '../common'

const BackgroundLayout = () => {
    return (
        <div className="relative w-full min-h-screen">
            <BackgroundImage />

            <div className="relative px-4 z-10 text-[color:var(--app-fg,#fff)]">
                <Outlet />
            </div>
        </div>
    )
}

export default BackgroundLayout
