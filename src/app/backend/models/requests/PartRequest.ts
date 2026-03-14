export class PartRequest {
    partNumber: String
    processId: String
    username: String
    count: number
    amount: number

    constructor(partNumber: String, processId: String, username: String, count: number, amount: number) {
        this.partNumber = partNumber
        this.processId = processId
        this.username = username
        this.count = count
        this.amount = amount
    }
}