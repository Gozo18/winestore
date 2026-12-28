import { submitWithdrawal } from "./actions/withdrawal.actions"
import { sendWithdrawalEmails } from "@/email"

jest.mock("query-string", () => ({}))
jest.mock("@/email", () => ({ sendWithdrawalEmails: jest.fn() }))

const send = sendWithdrawalEmails as jest.Mock
const data = { name: "Jana Nová", email: "a@b.cz", orderNumber: "abc123" }

describe("online odstoupení od smlouvy", () => {
  it("pošle potvrzení s časem odeslání", async () => {
    const res = await submitWithdrawal(data)
    expect(res.success).toBe(true)
    expect(send.mock.calls[0][0]).toMatchObject(data)
    expect(send.mock.calls[0][0].sentAt).toBeTruthy()
  })

  it("neplatné údaje neodešle", async () => {
    const res = await submitWithdrawal({ ...data, email: "x" })
    expect(res.success).toBe(false)
    expect(send).not.toHaveBeenCalled()
  })

  it("selhání e-mailu zákazníkovi přizná", async () => {
    send.mockRejectedValueOnce(new Error("Resend"))
    jest.spyOn(console, "error").mockImplementationOnce(() => {})
    expect((await submitWithdrawal(data)).success).toBe(false)
  })
})
