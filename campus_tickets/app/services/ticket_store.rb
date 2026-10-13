class TicketStore
  class << self

    def reset!
      tickets.clear
      @accepted = 0
      @refused = 0
    end

    def all
      tickets.sort_by do |t|
        opened_on = t[:opened_on] || t["opened_on"] || ""
        opened_on.to_s
      end
    end

    def find(id)
      tickets.find { |t| t["ticket_id"] == id }
    end

    def add(ticket_attrs)
      tickets << ticket_attrs
    end

    def destroy(id)
      ticket = tickets.find { |t| t["ticket_id"] == id }
      return false unless ticket
      tickets.delete(ticket)
      true
    end

    def update(ticket, params)
      ticket.merge!(params.symbolize_keys)
    end

    def accepted
      @accepted ||= 0
    end

    def refused
      @refused ||= 0
    end

    def accepted=(value)
      @accepted = value
    end

    def refused=(value)
      @refused = value
    end

    private

    def tickets
      @tickets ||= []
    end
  end
end
TicketStore.reset!
