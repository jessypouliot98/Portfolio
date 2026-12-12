import React from "react";
import {Document,Page,View,Text,renderToStream} from "@react-pdf/renderer";
import {registerFonts} from "../../utils/registerFonts";
import {Section} from "../../components/Section";
import {SectionTitle} from "../../components/SectionTitle";

type Identity={name:string;contact:string};
type Block={kind:string;items:string[][]};
export function renderStudioV1(identity:Identity,blocks:Block[]) {
  registerFonts();
  return renderToStream(<Document><Page size="LETTER" style={{padding:38,fontFamily:"Roboto",fontSize:10,lineHeight:1.35}}>
    <Text style={{fontSize:22,fontWeight:700}}>{identity.name}</Text>
    <Text>{identity.contact}</Text>
    {blocks.map(b=><View key={b.kind}>
      <Text minPresenceAhead={32} style={{marginTop:12,fontSize:14,fontWeight:700}}>{b.kind.toUpperCase()}</Text>
      {b.items.map((lines,i)=><View wrap={false} key={i} style={{marginTop:5}}>
        {lines.map((line,j)=><Text key={j} style={{fontWeight:j===0?500:400}}>{line}</Text>)}
      </View>)}
    </View>)}
  </Page></Document>);
}
export function renderStudioV2(identity:Identity,blocks:Block[],singleColumn=false) {
  registerFonts();
  const sections=(entries:Block[])=>entries.map(block=><Section key={block.kind}>
    {block.items.map((lines,index)=><View key={index} wrap={false} style={{marginBottom:5}}>
      {index===0 && <SectionTitle>{block.kind.toUpperCase()}</SectionTitle>}
      {lines.map((line,j)=><Text key={j} style={{fontWeight:j===0?500:400}}>{line}</Text>)}
    </View>)}
  </Section>);
  const split=blocks.findIndex(block=>["strengths","skills","education","languages","interests"].includes(block.kind));
  const boundary=singleColumn || split<0 ? blocks.length : split;
  return renderToStream(<Document><Page size="LETTER" style={{padding:32,fontFamily:"Roboto",fontSize:10}}>
    <Text style={{fontSize:22,fontWeight:700}}>{identity.name}</Text><Text>{identity.contact}</Text>
    <View style={{flexDirection:"row",gap:12}}>
      {boundary>0 && <View style={{flex:2}}>{sections(blocks.slice(0,boundary))}</View>}
      {boundary<blocks.length && <View style={{flex:1}}>{sections(blocks.slice(boundary))}</View>}
    </View>
  </Page></Document>);
}
