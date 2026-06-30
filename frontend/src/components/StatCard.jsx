export default function StatCard({title,value}){

return(

<div style={{

background:"white",
padding:25,
borderRadius:10,
boxShadow:"0 0 10px rgba(0,0,0,.08)"

}}>

<h4>{title}</h4>

<h1>{value}</h1>

</div>

)

}