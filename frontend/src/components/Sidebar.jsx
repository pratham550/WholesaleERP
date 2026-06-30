import {Link} from "react-router-dom";

import{

LayoutDashboard,
Package,
Users

} from "lucide-react";

export default function Sidebar(){

return(

<div style={{

width:250,
height:"100vh",
background:"#111827",
color:"white",
padding:25

}}>

<h2 style={{marginBottom:40}}>

WholesaleERP

</h2>

<div style={{display:"flex",flexDirection:"column",gap:20}}>

<Link to="/">

<LayoutDashboard size={18}/>

 Dashboard

</Link>

<Link to="/products">

<Package size={18}/>

 Products

</Link>

<Link to="/customers">

<Users size={18}/>

 Customers

</Link>

</div>

</div>

)

}