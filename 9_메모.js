const express = require("express")
const path = require("path")
const { MongoClient, ObjectId, ReturnDocument } = require("mongodb")

const app = express()
const PORT = 3000

app.use(express.json())
app.use(express.static(path.join(__dirname, "public")))

// .env 파일의 값을 process.env로 불러옵니다 (Node 20.12+ 내장 기능)
try {
    process.loadEnvFile()
} catch {
    // .env 파일이 없으면 이미 설정된 환경변수를 그대로 사용합니다
}

const url = process.env.MONGO_URL
if (!url) {
    throw new Error("MONGO_URL 환경변수가 없습니다. .env.example을 참고해 .env를 만들어주세요.")
}
const client = new MongoClient(url)

const dbName = "memo"
let memoCollection

async function startServer() {
    try {
        await client.connect()
        console.log("MongoDB 연결 성공!!")

        const db = client.db(dbName)
        memoCollection = db.collection("memos")

        app.listen(PORT, () => {
            console.log("서버 실행 중...")
        })
    } catch (error) {
        console.log("MongoDB 연결 실패: ", error)
    }
}

startServer()

app.get("/memos", async(req, res) => {
    try {
        const { keyword } = req.query
        let filter = {}

        if(keyword && keyword.trim() !== "") {
            filter = {
                text: { $regex: keyword.trim(), $options: "i" }
            }
        }

        const memos = await memoCollection.find(filter).sort({ createdAt: -1 }).toArray()
        res.json({
            success: true,
            count: memos.length,
            memos
        })

    }catch(error) {
        console.log("메모 조회 오류: ", error)
        res.status(500).json({
            success: false,
            message: "메모 조회 중 오류 발생!"
        })
    }
})

app.post("/memo", async(req, res) => {
    try{
        // { text: "메모값" }
        const { text } = req.body
        if(!text || text.trim() === "") {
            return res.status(404).json({
                success: false,
                message: "메모 내용을 입력해주세요"
            })
        }

        const newMemo = {
            text: text.trim(),
            createdAt: new Date()
        }

        await memoCollection.insertOne(newMemo)

        const memos = await memoCollection.find().sort({ createdAt: -1 }).toArray()

        res.status(201).json({
                success: true,
                message: "메모가 추가되었습니다.",
                memos
        })

    } catch (error) {
        console.log("메모 저장 오류: ", error)
        res.status(500).json({
                success: false,
                message: "서버 오류가 발생!!"
        })
    }
}) // 비동기로 처리하는 이유는 동기로 처리할 경우 여러 사람이 들어오는 경우 병목현상이 생긴다.

app.put("/memos/:id", async(req, res) => {
    try{
        const { id } = req.params
        const { text } = req.body

        // id가 MongoDB ObjectId 형식인지 검사하고 아니면 400에러를 반환
        if(!ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "올바르지 않은 메모 형식!!"
            })
        }
        if(!text || text.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "변경할 내용을 입력해주세요"
            })
        }

        const result = await memoCollection.findOneAndUpdate(
            { _id: new ObjectId(id) },
            {
                $set: {
                    text: text.trim(),
                    updatedAt: new Date()
                }
            },
            {
                returnDocument: "after" // 변경된 이후 값
            }
        )

        if(!result) {
            return res.status(404).json({
                success: false,
                message: "해당 id의 메모를 찾을 수 없습니다."
            })
        }
        res.json({
            success: true,
            message: "메모가 수정되었습니다. (PUT)",
            memo: result
        })

    }catch(error){
        console.log("메모 수정 오류(PUT): ", error)
        return res.status(500).json({
            success: false,
            message: "메모 수정 중 오류가 발생."
        })
    }
})

app.delete("/memos/:id", async(req, res) => {
    try{
        const { id } = req.params

        if(!ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "올바르지 않은 메모 id 형식!!"
            })
        }

        const result = await memoCollection.deleteOne({
            _id: new ObjectId(id)
        })

        if (result.deletedCount === 0) {
            return res.status(404).json({
                success: false,
                message: "삭제할 메모를 찾을 수 없습니다."
            })
        }

        const memos = await memoCollection.find().sort({ createdAt: -1 }).toArray()
        res.json({
            success: true,
            message: "메모가 삭제되었습니다.",
            memo: result,
            count: memos.length,
            memos
        })
    }catch(error){
        console.log("메모 삭제 오류: ", error)
        return res.status(500).json({
            success: false,
            message: "메모 삭제 중 오류가 발생!!"
        })
    }
})




