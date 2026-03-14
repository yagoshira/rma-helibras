export class FinishRequest {
    processId: String
    username: String
    count: number

    constructor(processId: String, username: String, count: number) {
        this.processId = processId
        this.username = username
        this.count = count
    }
}