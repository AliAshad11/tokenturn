import Link from "next/link";
export const metadata={title:"Page not found"};
export default function NotFound(){
 return(<div className="notfound wrap">
   <div className="code">404</div>
   <h1>This token was never called.</h1>
   <p className="lead" style={{margin:"0 auto 26px"}}>The page you are looking for does not exist or has moved.</p>
   <p><Link className="btn btn-amber" href="/">Back to home</Link>{" "}<Link className="btn btn-ghost" href="/display">Waiting-room display</Link></p>
 </div>);
}
