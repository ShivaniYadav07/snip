const express = require('express');
const router = express.Router()

const { CreateUrl, SearchUrl, Deleteurl, Updateurl } = require("../controllers/url.controllers");

router.post('/createurl', CreateUrl);
router.get('/geturl', SearchUrl);
router.delete('/delete/:id', Deleteurl);
router.patch('/update/:id', Updateurl);


module.exports = router;