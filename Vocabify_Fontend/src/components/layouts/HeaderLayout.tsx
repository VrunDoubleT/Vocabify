import {Outlet} from 'react-router-dom'
import {BackgroundImage, Breadcrumbs} from '../common'
import NavigationHeader from './NavigationHeader'

const HeaderLayout = () => {
    return (
        <div className="relative w-full h-screen">
            <BackgroundImage />

            <div className="h-full">
                <div className="h-full overflow-y-auto custom-scroll">
                    <main className="relative pb-12 px-5 z-10 mx-auto w-full max-w-5xl text-[color:var(--app-fg,#fff)]">
                        <NavigationHeader />
                        <Breadcrumbs />
                        <div className="w-full">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </div>
    )
}

export default HeaderLayout
