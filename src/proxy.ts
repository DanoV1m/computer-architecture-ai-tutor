import { NextRequest, NextResponse } from "next/server";
import { authorizeTutor } from "./lib/access";

export function proxy(req: NextRequest) {
  const status=authorizeTutor(req.headers.get("authorization"),process.env.TUTOR_USERNAME,process.env.TUTOR_PASSWORD,process.env.NODE_ENV==="production");
  if (status===200) return NextResponse.next();
  return new NextResponse(status===503 ? "Private tutor access is not configured." : "Authentication required.",{
    status,headers:status===401 ? {"WWW-Authenticate":'Basic realm="Private Tutor", charset="UTF-8"',"Cache-Control":"no-store"} : {"Cache-Control":"no-store"}
  });
}
export const config={matcher:["/((?!_next/static|_next/image|favicon.ico).*)"]};
