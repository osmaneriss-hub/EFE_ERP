// Panorama product types and additional EFE ERP manufacturing classifications.
export const productTypes=Object.freeze(["Normal","Karma Koli","POP","Bedelsiz","Depozito","Demirbaş","E-İskonto Hediye","Paket Ürün","Hizmet","Sayaç","Stand","Palye","Hammadde","Yarı Mamul","Mamul","Promosyon Ürünü","Rakip Ürün"]);
export function validateProductType(value){
 if(value===undefined||value===null||value==="")return;
 if(!productTypes.includes(value))throw Error("Geçersiz ürün tipi.");
}
export function isDepositProduct(product){
 return product?.product_type==="Depozito"&&product.is_active===true;
}
