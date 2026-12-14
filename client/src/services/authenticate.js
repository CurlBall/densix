const bcrypt =  require("bcrypt")

const saltRounds = 10

function encryptPwd(decrypted) { //encrypt password
    return bcrypt.hash(decrypted, saltRounds)
}

function verifyPwd (decrypted, encrypted) { //ensure decrypted password is the same as the encrypted password
    return bcrypt.compare(decrypted, encrypted)
}

module.exports = { encryptPwd, verifyPwd }