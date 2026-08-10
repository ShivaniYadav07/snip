const express = require('express');
const router = express.Router()

const {
    CreateUrl,
    SearchUrl,
    Deleteurl,
    Updateurl,
    GetQrCode
} = require("../controllers/url.controllers");
const { createUrlLimiter } = require('../middleware/rateLimit');

router.post('/createurl', createUrlLimiter, CreateUrl);
router.get('/geturl', SearchUrl);
router.get('/qr/:shortCode', GetQrCode);
router.delete('/delete/:id', Deleteurl);
router.patch('/update/:id', Updateurl);


module.exports = router;
