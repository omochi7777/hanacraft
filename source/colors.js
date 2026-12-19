const shades={
 胡粉色:'fffcef',生成色:'fff0d2',卯の花色:'eeeef3',桜色:'f7d9de',桃色:'ffa2bc',紅梅色:'e58699',
 珊瑚色:'f79683',朱色:'e57851',柿色:'d37b39',山吹色:'ffac40',菜の花色:'ffda55',若草色:'a5bd63',
 苔色:'71904a',浅葱色:'62b3af',水色:'b6deee',空色:'9ecaff',露草色:'719fdf',藤色:'a798f7',
 薄藤色:'daccee',藤桃色:'e8b6ef',葡萄色:'864b72',藍色:'31546d',墨色:'343434',灰色:'999999',栗色:'80503a',胡桃色:'b07750',白茶:'e8cfa3',黄唐茶:'97633f',焦茶:'664332',丁子茶:'bc7144',香染:'ca9058'
}
export function colorName(color){
 let best,least=Infinity
 for(const [name,hex] of Object.entries(shades)){
  const distance=[0,2,4].reduce((sum,i)=>sum+(parseInt(color.slice(i+1,i+3),16)-parseInt(hex.slice(i,i+2),16))**2,0)
  if(distance<least){least=distance;best=name}
 }
 return best
}
