import type { Dispatch, SetStateAction } from "react";
import type { ApiMessage, PickupRequest, ShipmentStatus } from "../../types/shipment";

type StatusForm = { shipment_status: ShipmentStatus | "" };
interface ModalUpdateProps {
  onShow: boolean;
  setShow: (show: boolean) => void;
  id: string | null;
  dataDetail?: Partial<PickupRequest>;
  loading: boolean;
  onRefresh: Dispatch<SetStateAction<number>>;
}
import api from "../../services/api";
import { useEffect } from "react";
import { Button, Form, Spinner } from "react-bootstrap";
import Modal from "react-bootstrap/Modal";
import { useForm } from "react-hook-form";
import { toast } from "../Toast";

function ModalUpdate({ onShow, setShow, id, dataDetail = {}, loading, onRefresh }: ModalUpdateProps) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<StatusForm>({
    defaultValues: { shipment_status: dataDetail.shipment_status ?? "" },
  });

  useEffect(() => {
    if (dataDetail) {
      setValue("shipment_status", dataDetail.shipment_status ?? "");
    }
  }, [dataDetail, setValue]);

  const onSubmit = (data: StatusForm) => {
    // const formData = new FormData();
    // payload.append("shipment_status", data.shipment_status);

    const payload = {
      shipment_status: data.shipment_status,
    };

    api
      .put<ApiMessage>(
        `/pickup-request/${id}`,
        payload
        // {
        //   headers: {
        //     "Content-Type": "multipart/form-data",
        //   },
        // }
      )
      .then((response) => {
        if (response.data.status === "success") {
          setShow(false);
          toast({ message: "Status updated", title: "Success" });
          onRefresh((prev) => prev + 1);
        }
      })
      .catch((error) => {
        console.error("Error updating request:", error);
        toast({
          message: "Failed to update request. Please try again.",
          title: "Error",
        });
      });
  };

  return (
    <>
      <Modal show={onShow} onHide={() => setShow(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Update</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {loading ? (
            <div className="text-center">
              <Spinner animation="border" />
            </div>
          ) : (
            <Form>
              <Form.Group controlId="poNumber" className="mb-3">
                <Form.Label>Shipment Status:</Form.Label>
                <Form.Select
                  {...register("shipment_status", {
                    required: "Status is required",
                  })}
                  isInvalid={!!errors.shipment_status}
                >
                  <option>Waiting</option>
                  <option>On process</option>
                  <option>On delivery</option>
                  <option>Has arrived</option>
                  <option>Finished</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errors.shipment_status?.message}
                </Form.Control.Feedback>
              </Form.Group>
            </Form>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="success" onClick={handleSubmit(onSubmit)}>
            Confirm Update
          </Button>
        </Modal.Footer>
      </Modal>

    </>
  );
}

export default ModalUpdate;
