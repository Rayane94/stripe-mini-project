import { NextResponse } from "next/server";
import Stripe from "stripe";
import { headers } from "next/headers";
import { getStripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function POST(req:Request){
  const signature=headers().get('stripe-signature');
  const secret=process.env.STRIPE_WEBHOOK_SECRET;
  if(!signature||!secret)return NextResponse.json({error:'Configuration webhook manquante'},{status:400});
  let event:Stripe.Event;
  try{event=getStripe().webhooks.constructEvent(await req.text(),signature,secret);}catch(e){console.error('Signature webhook invalide',e);return NextResponse.json({error:'Signature invalide'},{status:400});}
  try{
    if(event.type==='checkout.session.completed'){
      const session=event.data.object as Stripe.Checkout.Session;
      const userId=Number(session.metadata?.userId);
      if(userId&&session.customer){await prisma.user.update({where:{id:userId},data:{stripeCustomerId:String(session.customer)}});}
      if(session.mode==='payment'&&userId&&session.payment_status==='paid'){
        await prisma.order.upsert({where:{stripeCheckoutSession:session.id},update:{status:'paid'},create:{userId,productId:session.metadata?.productId||'unknown',productName:session.metadata?.productName||'Produit',amount:Number(session.metadata?.amount||0),stripeCheckoutSession:session.id,status:'paid'}});
      }
      if(session.mode==='subscription'&&userId&&session.subscription){await prisma.user.update({where:{id:userId},data:{isPremium:true,stripeSubscriptionId:String(session.subscription),stripeCustomerId:session.customer?String(session.customer):undefined}});}
    }
    if(event.type==='customer.subscription.updated'){
      const sub=event.data.object as Stripe.Subscription;
      const userId=Number(sub.metadata?.userId);
      const active=['active','trialing'].includes(sub.status);
      if(userId)await prisma.user.update({where:{id:userId},data:{isPremium:active,stripeSubscriptionId:sub.id,stripeCustomerId:String(sub.customer)}});
    }
    if(event.type==='customer.subscription.deleted'){
      const sub=event.data.object as Stripe.Subscription;
      await prisma.user.updateMany({where:{stripeSubscriptionId:sub.id},data:{isPremium:false,stripeSubscriptionId:null}});
    }
    return NextResponse.json({received:true});
  }catch(e){console.error('Erreur traitement webhook',e);return NextResponse.json({error:'Erreur de traitement'},{status:500});}
}
