# .env说明

<code>
DATABASE_URL= <br/>
INITIAL_ADMIN_PASSWORD= <br/>
NEXT_PUBLIC_BASE_URL="http://localhost:3000" # 外部调用API用，按情况填写 <br/>
IMG_INTERN_PATH="./public/images" # 图片的内部存储路径
IMG_SUPPLY_PATH="/images" # 图片的外部访问路径<br/>
<br/>
# 写收款接口信息，如 <br/>
MERCHANT_ID= <br/>
MERCHANT_KEY= <br/>
NOTIFY_URL= <br/>
</code>

# 打开方式

<code>
npm install <br/>
npx prisma migrate deploy <br/>
npx prisma db seed  <br/>
npm run dev <br/>
</code>

## 生产更新时

<code>
npm ci <br/>
npx prisma migrate deploy <br/>
npm run build <br/>
</code>
