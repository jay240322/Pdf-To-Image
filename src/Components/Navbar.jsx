import React from 'react'
import Switch from './Switch.jsx';

const Navbar = () => {
  return (
   <>
     <div className="nav-container">
        <div className="nav-boxes">
            <Switch/>
        </div>
        <div className="nav-boxes">
            <div id="github">
                <a href='https://github.com/jay240322'><i className="fa-brands fa-github" style={{ color: "white" }}></i></a>
                 <div id="msg">Github</div>
            </div>
        </div>
     </div>
   </>
  )
}

export default Navbar